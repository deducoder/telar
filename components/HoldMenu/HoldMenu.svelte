<script lang="ts">
	import '../shared/hold.js';
	import { flushSync, tick } from 'svelte';
	import { EDGE, GAP, fitsAtRight, placeClosed } from '../shared/anchored.svelte';
	import { copyText as copyToClipboard } from '../shared/clipboard';
	import { opensUp } from '../shared/floor';
	import { moveInMenu } from '../shared/menu';
	import { raise, settle } from '../shared/top-layer';
	import Toast from '../Toast/Toast.svelte';
	import { HOLD, SLOP, copyText, leavesApp } from './hold-menu';

	interface Props {
		/** The option that goes where the link leads. */
		openLabel: string;
		/** The option that copies the address of the link. */
		copyLabel: string;
		/** The option that opens the share sheet of the phone; it is not shown on a phone that has none. */
		shareLabel: string;
		/** The name of the menu for a screen reader. */
		label: string;
		/** What the toast says once the address is copied. */
		copiedLabel: string;
		/** What the toast says when the phone did not let it be copied. */
		copyFailedLabel: string;
	}

	let { openLabel, copyLabel, shareLabel, label, copiedLabel, copyFailedLabel }: Props = $props();

	// The icons of the options, 960 units as `t-ico`: a box with an arrow out of it, two sheets and a box with an arrow up
	const OPEN = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h280v80H200v560h560v-280h80v280q0 33-23.5 56.5T760-120H200Zm188-212-56-56 372-372H560v-80h280v280h-80v-144L388-332Z';
	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
	const SHARE = 'M240-40q-33 0-56.5-23.5T160-120v-440q0-33 23.5-56.5T240-640h120v80H240v440h480v-440H600v-80h120q33 0 56.5 23.5T800-560v440q0 33-23.5 56.5T720-40H240Zm200-280v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z';
	let link = $state<HTMLAnchorElement | null>(null);
	let canShare = $state(false);
	let panel = $state<HTMLElement>();
	let left = $state(0);
	let top = $state<string | undefined>();
	let bottom = $state<string | undefined>();
	let up = $state(false);
	// Over every layer that is open: a dialog or a sheet, and one opened from another, sits a tier above the one it came from
	let tier = $state<number | undefined>();
	// A link inside what is in the top layer of the browser, as an option of a menu over its box: only from that layer is this menu over it,
	// and what catches a touch goes there first, to be under the menu
	let catcher = $state<HTMLElement>();
	let raised = $state(false);

	// The finger on a link that leaves the app, until it is held long enough, moves away or lifts
	let held: { x: number; y: number; timer: ReturnType<typeof setTimeout> } | null = null;
	// The click that comes when the finger lifts from a link whose menu opened does not go there; any other click, as the one on an
	// option of the menu, forgets it, so a phone that sends none at that lift loses nothing
	let swallow: HTMLAnchorElement | null = null;
	// The link under a finger that is still down, from the touch until it lifts, also once its menu opened: the phone starts the
	// selection of its text a moment after the menu, and the finger keeps no selection on it
	let pressed: HTMLAnchorElement | null = null;

	function letGo() {
		if (held) clearTimeout(held.timer);
		held = null;
	}

	function open(target: HTMLAnchorElement) {
		held = null;
		swallow = target;
		canShare = typeof navigator.share === 'function';
		const tiers = Array.from(document.querySelectorAll('[aria-modal="true"]'), (layer) => Number.parseInt(getComputedStyle(layer).zIndex, 10)).filter((one) => !Number.isNaN(one));
		tier = tiers.length ? Math.max(...tiers) + 1 : undefined;
		target.classList.add('is-active');
		raised = !!panel!.showPopover && !!target.closest(':popover-open');
		if (raised) {
			flushSync();
			raise(catcher!);
			// Up again, so it is the last one there
			settle(panel!.parentElement!);
			raise(panel!.parentElement!);
		} else settle(panel!.parentElement!);
		// Placed while it is still closed, so it arrives from its own side of the piece
		placeClosed(panel!.parentElement!, () => {
			place(target);
			flushSync();
		});
		link = target;
		tick().then(first);
	}

	// Next to the piece: under it when it fits above the bars of the screen, otherwise over it; at its right edge, as every menu
	function place(target: HTMLAnchorElement) {
		const piece = target.getBoundingClientRect();
		const size = panel!.getBoundingClientRect();
		up = opensUp(piece, size.height, GAP);
		top = up ? undefined : `${piece.bottom + GAP}px`;
		bottom = up ? `${window.innerHeight - piece.top + GAP}px` : undefined;
		left = fitsAtRight(piece, size.width) ? Math.min(piece.right, window.innerWidth - EDGE) - size.width : EDGE;
	}

	const first = () => {
		if (!panel?.contains(document.activeElement)) panel?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true });
	};

	// A touch that starts outside the open menu
	let outside = false;

	function close() {
		link?.classList.remove('is-active');
		link = null;
		raised = false;
		outside = false;
	}

	let toast = $state<{ id: number; tone: 'success' | 'danger'; text: string } | null>(null);
	let said = 0;

	// Each option closes the menu first; the clipboard and the share sheet are asked for in the same touch that chooses them,
	// the only moment a browser gives them
	function go(target: HTMLAnchorElement) {
		close();
		target.click();
	}

	async function copy(target: HTMLAnchorElement) {
		close();
		// From the place of the link: a dialog that keeps the focus inside it lets the old command work there
		const done = await copyToClipboard(copyText(target.href), target.parentElement ?? document.body);
		toast = { id: ++said, tone: done ? 'success' : 'danger', text: done ? copiedLabel : copyFailedLabel };
	}

	function share(target: HTMLAnchorElement) {
		close();
		// Closing the share sheet without choosing rejects it: nothing else happens
		navigator.share({ url: target.href }).catch(() => {});
	}

	$effect(() => {
		const lift = () => {
			letGo();
			pressed?.classList.remove('is-held');
			pressed = null;
		};
		const down = (event: PointerEvent) => {
			lift();
			// A new touch: the click of the lift of a hold never comes after it, so a phone that sent none at that lift keeps this touch
			swallow = null;
			if (event.pointerType !== 'touch' || link) return;
			const target = (event.target as Element | null)?.closest?.('a[href]');
			if (!(target instanceof HTMLAnchorElement) || !leavesApp(target, location.origin)) return;
			pressed = target;
			target.classList.add('is-held');
			held = { x: event.clientX, y: event.clientY, timer: setTimeout(() => open(target), HOLD) };
		};
		const move = (event: PointerEvent) => {
			if (held && Math.hypot(event.clientX - held.x, event.clientY - held.y) > SLOP) letGo();
		};
		const click = (event: MouseEvent) => {
			if (!swallow) return;
			if (swallow.contains(event.target as Node)) {
				event.preventDefault();
				event.stopPropagation();
			}
			swallow = null;
		};
		// While the finger is on the link or its menu is open, the phone starts no selection of text: it may cancel the finger as its own
		// gesture begins, and the menu is still there
		const select = (event: Event) => {
			if (pressed || link) event.preventDefault();
		};
		document.addEventListener('pointerdown', down, true);
		document.addEventListener('pointermove', move, true);
		document.addEventListener('pointerup', lift, true);
		document.addEventListener('pointercancel', lift, true);
		document.addEventListener('click', click, true);
		document.addEventListener('selectstart', select, true);
		return () => {
			lift();
			document.removeEventListener('pointerdown', down, true);
			document.removeEventListener('pointermove', move, true);
			document.removeEventListener('pointerup', lift, true);
			document.removeEventListener('pointercancel', lift, true);
			document.removeEventListener('click', click, true);
			document.removeEventListener('selectstart', select, true);
		};
	});

	$effect(() => {
		if (!link) return;
		// Before a sheet or a dialog under it hears it: Escape closes the menu alone. On the whole page, not on the menu as in Menu:
		// the finger that lifts from the link gives it the focus back
		const escape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape') return;
			event.preventDefault();
			event.stopPropagation();
			close();
		};
		// The menu is fixed next to its piece: when the page or a box inside it scrolls, the piece goes away from it, so it closes
		const scroll = () => close();
		document.addEventListener('keydown', escape, true);
		document.addEventListener('scroll', scroll, { capture: true, passive: true });
		return () => {
			document.removeEventListener('keydown', escape, true);
			document.removeEventListener('scroll', scroll, { capture: true });
		};
	});
</script>

{#snippet icon(path: string)}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={path} /></svg>{/snippet}

<!-- Over every layer that is open, the toast of the copied link too -->
<div style="display:contents" style:--z-dialog={tier}>
{#if link || raised}
	<!-- A touch outside the menu lands here: it closes the menu and nothing under it hears it, nor takes the focus from the menu. The click of the finger that held the
	     link and lifts over it is not one: only a touch that also starts here closes -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div
		bind:this={catcher}
		class="t-holdmenu-catch"
		onpointerdown={(event) => {
			event.preventDefault();
			outside = true;
		}}
		ontouchstart={() => (outside = true)}
		onmousedown={(event) => event.preventDefault()}
		onclick={() => outside && close()}
	></div>
{/if}
	<!-- The menu stays in the page, closed, so it can arrive and go back the way it came -->
	<div class="t-menu-wrap t-holdmenu" class:t-menu-wrap--up={up} class:is-closed={!link} inert={!link} style:left="{left}px" style:top style:bottom>
		<span class="t-menu-shadow"></span>
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div bind:this={panel} class="t-menu" role="menu" aria-label={label} onkeydown={(event) => moveInMenu(event, Array.from(panel!.querySelectorAll<HTMLElement>('[role="menuitem"]')))}>
			<span class="t-menu-fill"></span>
			<button type="button" role="menuitem" tabindex="-1" onclick={() => link && go(link)}>{@render icon(OPEN)}{openLabel}</button>
			<button type="button" role="menuitem" tabindex="-1" onclick={() => link && copy(link)}>{@render icon(COPY)}{copyLabel}</button>
			{#if canShare}<button type="button" role="menuitem" tabindex="-1" onclick={() => link && share(link)}>{@render icon(SHARE)}{shareLabel}</button>{/if}
		</div>
	</div>

<Toast {toast} ondismiss={(id) => toast?.id === id && (toast = null)} />
</div>
