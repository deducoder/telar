<script lang="ts" module>
	/** The card that is open in the document: only one shows its action at a time. */
	let shown: { close: () => void } | undefined;
</script>

<script lang="ts">
	import '../shared/hold.js';
	import type { Snippet } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { milliseconds, token } from '../shared/motion';

	interface Props {
		/** What a screen reader hears of the action, which shows only its icon, with what it removes: «Quitar Elemento dos». */
		removeName: string;
		/** Removes it, once the line has left: the product puts its removed place where it was (`RemovedPlace` with `swiped`). */
		onremove?: () => void;
		/** The card that slides: a line (`t-li`) of a list of cards (`t-li-cards`). */
		children: Snippet;
	}

	let { removeName, onremove, children }: Props = $props();

	/** How wide the action is, and the room between it and the card. */
	const ACTION = 88;
	const GAP = 8;
	/** Where the card rests while its action is in view. */
	const OPEN = -(ACTION + GAP);
	/** How far a finger goes before it is a slide or a scroll. */
	const SLOP = 8;
	/** Past Quitar the card follows the finger less, so it feels the weight of what is about to go. */
	const DRAG_PAST = 0.6;
	/** To the right, where there is nothing to show, the card gives a little and stops: it never goes past this. */
	const GIVE = 40;
	const TRASH =
		'M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z';

	const calm = new MediaQuery('prefers-reduced-motion: reduce');

	/** How far the card is taken to the left. */
	let x = $state(0);
	/** It is leaving: the card goes out and the action fills the line, then it loses its color for a dashed line. */
	let leaving = false;
	let faded = $state(false);
	let later: ReturnType<typeof setTimeout> | undefined;
	/** The room the card leaves, 8 from it: the action is seen only there, so at rest there is none. */
	const room = $derived(Math.max(0, -x - GAP));
	/** How much of its icon is seen: it comes in small and faint as the action comes out, and is whole at 88. */
	const grown = $derived(Math.min(1, Math.max(0, (room - 16) / (ACTION - 16))));
	/** Where the icon goes from its place in the 88 at the right: always in the middle of the room, narrower or stretched. */
	const shift = $derived((ACTION - room) / 2);
	/** A finger has it: the card follows it, with no slide of its own. */
	let held = $state(false);
	let root: HTMLElement | undefined = $state();
	let card: HTMLElement | undefined = $state();
	let act: HTMLButtonElement | undefined = $state();
	let drag: { pointer: number; startX: number; startY: number; from: number; way?: 'side' | 'down'; width: number } | undefined;

	const me = { close };

	function close() {
		if (leaving) return;
		// What closes hides the action: it does not keep the keyboard focus where nothing is seen
		if (act && document.activeElement === act) act.blur();
		x = 0;
		if (shown === me) shown = undefined;
	}

	/** Only one card shows its action: this one closes the one that did. */
	function claim() {
		if (shown && shown !== me) shown.close();
		shown = me;
	}

	function open() {
		if (leaving) return;
		claim();
		x = OPEN;
	}

	// The line leaves where it is (A3): the card goes on to the left and the action fills the line, with its trash in the middle; then
	// the action loses its color where it is and keeps its line, dashed, which is how the removed place starts. Only then the product
	// is told, so it puts the place there. With less motion it is told at once.
	function remove() {
		if (leaving) return;
		if (shown === me) shown = undefined;
		if (calm.current || !root) {
			onremove?.();
			x = 0;
			return;
		}
		leaving = true;
		held = false;
		x = -(root.offsetWidth + GAP);
		const slide = milliseconds(token(root, '--motion-slide'));
		const base = milliseconds(token(root, '--motion-base'));
		later = setTimeout(() => {
			faded = true;
			later = setTimeout(() => {
				onremove?.();
				// A product that keeps the line: it comes back to its place
				later = setTimeout(() => {
					leaving = false;
					faded = false;
					x = 0;
				});
			}, base * 0.6);
		}, slide * 0.8);
	}

	function press(event: PointerEvent) {
		// A slide is for a finger or a pen; a mouse reaches the action with the keyboard, as the stepper does
		if (event.pointerType === 'mouse' || drag || leaving) return;
		drag = { pointer: event.pointerId, startX: event.clientX, startY: event.clientY, from: x, width: 0 };
	}

	function move(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		const dx = event.clientX - drag.startX;
		const dy = event.clientY - drag.startY;
		if (!drag.way) {
			if (Math.hypot(dx, dy) <= SLOP) return;
			drag.way = Math.abs(dx) > Math.abs(dy) ? 'side' : 'down';
			if (drag.way === 'down') return;
			held = true;
			claim();
			// Measured once, so each move does not ask the page for its layout again
			drag.width = card?.offsetWidth ?? 0;
			try {
				card?.setPointerCapture(event.pointerId);
			} catch {
				// The pointer is already gone.
			}
		}
		if (drag.way !== 'side') return;
		x = follow(drag.from + dx, drag.width);
	}

	/** Where the card goes for where the finger takes it: one to one up to Quitar, with resistance past it, and a little to the right. */
	function follow(to: number, width: number) {
		if (to > 0) return GIVE * (1 - 1 / (1 + to / GIVE / 2));
		if (to > OPEN) return to;
		return Math.max(-width, OPEN + (to - OPEN) * DRAG_PAST);
	}

	function letGo(event: PointerEvent) {
		if (!drag || event.pointerId !== drag.pointer) return;
		const { way, from, width } = drag;
		drag = undefined;
		held = false;
		if (way === 'side' && event.type === 'pointerup') {
			// A narrow card rests open before it can be removed
			if (-x > Math.max(width / 2, -OPEN + ACTION / 2)) remove();
			else if (-x >= ACTION / 2) open();
			else close();
			return;
		}
		if (way === 'side') {
			// The browser took the finger: back to where it was
			if (from) open();
			else close();
			return;
		}
		// A tap on a card that shows its action only puts it back
		if (!way && from && event.type === 'pointerup') {
			swallow();
			close();
		}
	}

	/** The click that ends the tap that closed a card does nothing else: it does not reach what was under the finger. */
	function swallow() {
		const stop = (event: Event) => {
			event.preventDefault();
			event.stopPropagation();
			done();
		};
		// A touch the browser takes to scroll makes no click: then nothing is left to stop
		const done = () => {
			window.removeEventListener('click', stop, true);
			window.removeEventListener('pointercancel', done, true);
			clearTimeout(late);
		};
		window.addEventListener('click', stop, true);
		window.addEventListener('pointercancel', done, true);
		const late = setTimeout(done, 600);
	}

	// While its action is in view, a touch anywhere else puts the card back
	$effect(() => {
		if (x !== OPEN || held) return;
		const outside = (event: PointerEvent) => {
			if (root?.contains(event.target as Node)) return;
			close();
			swallow();
		};
		document.addEventListener('pointerdown', outside, true);
		return () => document.removeEventListener('pointerdown', outside, true);
	});

	// iOS Safari scrolls the page under a finger that slides the card even with `touch-action:pan-y`, and then cancels its pointer
	// events. Its touch events can stop that, but only once the finger goes to the side: a finger that goes down scrolls the page.
	$effect(() => {
		const node = card;
		if (!node) return;
		const keep = (event: TouchEvent) => {
			if (drag?.way === 'side' && event.cancelable) event.preventDefault();
		};
		node.addEventListener('touchmove', keep, { passive: false });
		return () => node.removeEventListener('touchmove', keep);
	});

	$effect(() => () => {
		clearTimeout(later);
		if (shown === me) shown = undefined;
	});
</script>

<div class="t-swipe" bind:this={root}>
	<button
		type="button"
		class="t-swipe-act"
		class:is-held={held}
		class:is-gone={faded}
		bind:this={act}
		style:clip-path={`inset(0 0 0 calc(100% - ${room}px) round var(--radius-card))`}
		aria-label={removeName}
		onclick={remove}
		onfocus={open}
		onblur={() => !held && close()}
	>
		<span class="t-swipe-in" class:is-held={held} style:translate={shift ? `${shift}px 0` : undefined} style:opacity={faded ? 0 : grown} style:scale={0.6 + 0.4 * grown}>
			<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={TRASH} /></svg>
		</span>
	</button>
	<div
		class="t-swipe-card"
		class:is-held={held}
		style:translate={x ? `${x}px 0` : undefined}
		bind:this={card}
		onpointerdown={press}
		onpointermove={move}
		onpointerup={letGo}
		onpointercancel={letGo}
	>
		{@render children()}
	</div>
</div>
