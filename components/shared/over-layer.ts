import { listIsOpen } from './own-list';

// What is open over what a layer shows: a menu, the panel of a field or a tooltip. It goes first and alone, so a layer looks here before
// it closes itself
interface Over {
	/** What opened it, inside the layer. */
	piece: Element;
	close: () => void;
	/** Whether a press out of it closes it. A tooltip is not closed by one. */
	pressed: boolean;
	/** The list that a `select` draws: the browser opens and closes it, and says neither. */
	own?: boolean;
}

// The last one that opened is the one on top
const opened = new Set<Over>();
// The Escape a piece answered on its own: the layer may hear the same key once the piece is gone
const escaped = new WeakMap<Event, Element>();

/** Says that something opened. What it returns says that it closed. */
export function opens(over: Over): () => void {
	opened.add(over);
	return () => void opened.delete(over);
}

/** Says that a `select` draws its list in the page: it counts while it is open. What it returns says that it no longer does. */
export const opensOwn = (piece: Element): (() => void) => opens({ piece, close() {}, pressed: true, own: true });

const isOpen = (one: Over) => !one.own || listIsOpen(one.piece);

/** Says that a piece closed with this Escape. */
export const escapes = (event: Event, piece: Element): void => void escaped.set(event, piece);

/** Whether a press on the veil of a layer closes something open in it. */
export const pressCloses = (layer: Element): boolean => [...opened].some((one) => one.pressed && layer.contains(one.piece) && isOpen(one));

/** Closes with Escape what is on top in a layer, and says whether there was something, also when it closed on its own. The browser needs its key to close the list of a `select`. */
export function escapeCloses(layer: Element, event: Event): boolean {
	const piece = escaped.get(event);
	if (piece && layer.contains(piece)) {
		event.preventDefault();
		return true;
	}
	const inside = [...opened].reverse().filter((one) => layer.contains(one.piece) && isOpen(one));
	// A `select` is known since it is in the page, so the box that holds it may have opened later: its open list is over it
	const top = inside.find((one) => one.own) ?? inside[0];
	if (!top?.own) event.preventDefault();
	top?.close();
	return !!top;
}
