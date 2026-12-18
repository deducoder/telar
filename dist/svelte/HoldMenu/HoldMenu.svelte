<script lang="ts">
	import '../shared/hold.js';
	import { tick } from 'svelte';
	import { floor } from '../shared/floor';
	import { HOLD, SLOP, leavesApp } from './hold-menu';

	interface Props {
		/** The option that goes where the link leads. */
		openLabel: string;
		/** The option that copies the address of the link. */
		copyLabel: string;
		/** The option that opens the share sheet of the phone; it is not shown on a phone that has none. */
		shareLabel: string;
		/** The name of the menu for a screen reader. */
		label: string;
	}

	let { openLabel, copyLabel, shareLabel, label }: Props = $props();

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
	// The click that comes when the finger lifts from a link whose menu opened does not go there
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
			<button type="button" role="menuitem" tabindex="-1" data-hold-open>{openLabel}</button>
			<button type="button" role="menuitem" tabindex="-1" data-hold-copy>{copyLabel}</button>
			{#if canShare}<button type="button" role="menuitem" tabindex="-1" data-hold-share>{shareLabel}</button>{/if}
		</div>
	</div>
{/if}
