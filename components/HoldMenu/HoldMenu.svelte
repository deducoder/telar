<script lang="ts">
	import '../shared/hold.js';
	import { tick } from 'svelte';
	import { floor } from '../shared/floor';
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

	const GAP = 8;
	const EDGE = 16;
	let link = $state<HTMLAnchorElement | null>(null);
	let canShare = $state(false);
	let panel = $state<HTMLElement>();
	let left = $state(0);
	let top = $state<number | undefined>();
	let bottom = $state<number | undefined>();

	// The finger on a link that leaves the app, until it is held long enough, moves away or lifts
	let held: { link: HTMLAnchorElement; x: number; y: number; timer: ReturnType<typeof setTimeout> } | null = null;
	// The click that comes when the finger lifts from a link whose menu opened does not go there; any other click, as the one on an
	// option of the menu, forgets it, so a phone that sends none at that lift loses nothing
	let swallow: HTMLAnchorElement | null = null;

	function letGo() {
		if (held) clearTimeout(held.timer);
		held = null;
	}

	function open(target: HTMLAnchorElement) {
		held = null;
		swallow = target;
		canShare = typeof navigator.share === 'function';
		target.classList.add('is-active');
		link = target;
	}

	function close() {
		link?.classList.remove('is-active');
		link = null;
	}

	let toast = $state<{ id: number; tone: 'ok' | 'error'; text: string } | null>(null);
	let said = 0;

	// Each option closes the menu first; the clipboard and the share sheet are asked for in the same touch that chooses them,
	// the only moment a browser gives them
	function go(target: HTMLAnchorElement) {
		close();
		target.click();
	}

	async function copy(target: HTMLAnchorElement) {
		close();
		try {
			await navigator.clipboard.writeText(copyText(target.href));
			toast = { id: ++said, tone: 'ok', text: copiedLabel };
		} catch {
			toast = { id: ++said, tone: 'error', text: copyFailedLabel };
		}
	}

	function share(target: HTMLAnchorElement) {
		close();
		// Closing the share sheet without choosing rejects it: nothing else happens
		navigator.share({ url: target.href }).catch(() => {});
	}

	$effect(() => {
		const down = (event: PointerEvent) => {
			letGo();
			if (event.pointerType !== 'touch' || link) return;
			const target = (event.target as Element | null)?.closest?.('a[href]');
			if (!(target instanceof HTMLAnchorElement) || !leavesApp(target, location.origin)) return;
			held = { link: target, x: event.clientX, y: event.clientY, timer: setTimeout(() => open(target), HOLD) };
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
		// While the finger holds the link, the phone starts no selection of its text
		const select = (event: Event) => {
			if (held) event.preventDefault();
		};
		document.addEventListener('pointerdown', down, true);
		document.addEventListener('pointermove', move, true);
		document.addEventListener('pointerup', letGo, true);
		document.addEventListener('pointercancel', letGo, true);
		document.addEventListener('click', click, true);
		document.addEventListener('selectstart', select, true);
		return () => {
			letGo();
			document.removeEventListener('pointerdown', down, true);
			document.removeEventListener('pointermove', move, true);
			document.removeEventListener('pointerup', letGo, true);
			document.removeEventListener('pointercancel', letGo, true);
			document.removeEventListener('click', click, true);
			document.removeEventListener('selectstart', select, true);
		};
	});

	// Next to the piece: under it when it fits above the bars of the screen, otherwise over it, from its left edge and inside the screen
	$effect(() => {
		if (!link || !panel) return;
		const piece = link.getBoundingClientRect();
		const size = panel.getBoundingClientRect();
		const below = floor(piece.bottom) - piece.bottom - GAP;
		const above = piece.top - GAP;
		const up = size.height > below && above > below;
		top = up ? undefined : piece.bottom + GAP;
		bottom = up ? window.innerHeight - piece.top + GAP : undefined;
		left = Math.max(EDGE, Math.min(piece.left, window.innerWidth - EDGE - size.width));
		tick().then(() => panel?.querySelector<HTMLElement>('[role="menuitem"]')?.focus({ preventScroll: true }));
	});
</script>

{#if link}
	<div class="t-menu-wrap t-holdmenu" style:left="{left}px" style:top={top === undefined ? undefined : `${top}px`} style:bottom={bottom === undefined ? undefined : `${bottom}px`}>
		<span class="t-menu-shadow"></span>
		<div bind:this={panel} class="t-menu" role="menu" aria-label={label}>
			<span class="t-menu-fill"></span>
			<button type="button" role="menuitem" tabindex="-1" onclick={() => go(link!)}>{openLabel}</button>
			<button type="button" role="menuitem" tabindex="-1" onclick={() => copy(link!)}>{copyLabel}</button>
			{#if canShare}<button type="button" role="menuitem" tabindex="-1" onclick={() => share(link!)}>{shareLabel}</button>{/if}
		</div>
	</div>
{/if}

<Toast {toast} ondismiss={(id) => toast?.id === id && (toast = null)} />
