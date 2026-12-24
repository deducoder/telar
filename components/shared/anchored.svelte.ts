import { flushSync, tick } from 'svelte';
import { around, opensUp } from './floor';

// The margin of the screen a panel never crosses, and how far it sits from what opens it
export const EDGE = 16;
export const GAP = 8;

// Every menu of Telar sits at the right edge of what opens it, so the options are always where the hand looks for them; only when it
// would cross the left margin of the screen from there does it sit at that margin instead
export function fitsAtRight(piece: DOMRect, width: number): boolean {
	return piece.right - width >= EDGE;
}

// A closed panel takes the side of what opens it at once, without moving there, so it arrives from that side: `place` puts it and
// updates the page, and the panel keeps no transition until the browser has its new closed place
export function placeClosed(wrap: HTMLElement, place: () => void): void {
	wrap.style.transition = 'none';
	place();
	getComputedStyle(wrap).translate;
	wrap.style.transition = '';
}

interface Piece {
	/** What holds the trigger and the panel: a touch out of it closes the panel. */
	readonly wrap: HTMLElement | undefined;
	readonly trigger: HTMLElement | undefined;
	/** The panel, inside the `t-menu-wrap` that moves. */
	readonly panel: HTMLElement | undefined;
	/** Centered under its trigger, which sits alone in the middle. */
	readonly center?: boolean;
	/** At the left edge of its trigger, as a field, where its text starts; at the right one when it does not fit. */
	readonly start?: boolean;
	open: boolean;
}

/** A panel that appears over the content, next to what opens it: where it goes, when it shows and what closes it. */
export function anchored(piece: Piece) {
	let up = $state(false);
	// Where the panel starts, from the left of what holds it, when it does not sit at the right edge of its trigger
	let left = $state<number>();
	// Placed while it is still closed, and shown only once its closed place is on its own side: it arrives from there, never over its button
	let shown = $state(false);

	/** `still` gives the focus back without bringing what opened it into view. */
	function close(returnFocus = true, still = false) {
		piece.open = false;
		if (returnFocus) tick().then(() => piece.trigger?.focus({ preventScroll: still }));
	}

	function place() {
		const trigger = piece.trigger!.getBoundingClientRect();
		up = opensUp(trigger, piece.panel!.getBoundingClientRect().height, GAP, around(piece.wrap!));
		side();
	}

	/** Where it starts, so it stays inside the screen. */
	function side() {
		const trigger = piece.trigger!.getBoundingClientRect();
		const size = piece.panel!.getBoundingClientRect();
		const room = around(piece.wrap!);
		const from = piece.wrap!.getBoundingClientRect().left;
		if (piece.start && trigger.left + size.width <= room.right - EDGE) left = trigger.left - from;
		else left = !piece.center && !fitsAtRight(trigger, size.width) ? EDGE - from : undefined;
	}

	function toggle() {
		if (piece.open) return close(false);
		// Tapped before the panel is in the page: it opens as the product opens it, placed once it is there
		if (!piece.panel) return void (piece.open = true);
		placeClosed(piece.panel.parentElement!, () => {
			place();
			flushSync();
		});
		piece.open = shown = true;
	}

	// Escape with the panel open, from its trigger or from inside it, closes only the panel: the layer under it never hears it.
	function onescape(event: KeyboardEvent) {
		if (event.key !== 'Escape' || !piece.open) return;
		event.preventDefault();
		event.stopPropagation();
		close();
	}

	// Opened by the product through `open`: placed first, shown on the next frame
	$effect(() => {
		if (!piece.open) {
			shown = false;
			return;
		}
		if (shown || !piece.panel || !piece.trigger) return;
		place();
		const frame = requestAnimationFrame(() => {
			placeClosed(piece.panel!.parentElement!, () => {});
			shown = true;
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		if (!piece.open) return;
		const outside = (event: Event) => {
			// The name of a field is one more place of its button, which closes the panel with the click that follows
			const names = (piece.trigger as HTMLButtonElement | undefined)?.labels ?? [];
			if ([...names].some((name) => name.contains(event.target as Node))) return;
			// A page that moved between the press and its end would take what is pressed from under it
			if (!piece.wrap?.contains(event.target as Node)) close(true, true);
		};
		// A window that changes does not turn an open panel over, but it could leave it past its side
		const resized = () => piece.trigger && piece.panel && side();
		document.addEventListener('pointerdown', outside);
		window.addEventListener('resize', resized);
		return () => {
			document.removeEventListener('pointerdown', outside);
			window.removeEventListener('resize', resized);
		};
	});

	return {
		get shown() {
			return shown;
		},
		get up() {
			return up;
		},
		get left() {
			return left;
		},
		close,
		toggle,
		onescape
	};
}
