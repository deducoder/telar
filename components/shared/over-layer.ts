// What is open over what a layer shows: a menu, the panel of a field or a tooltip. It goes first and alone, so a layer looks here before
// it closes itself
interface Over {
	/** What opened it, inside the layer. */
	piece: Element;
	close: () => void;
	/** Whether a press out of it closes it. A tooltip is not closed by one. */
	pressed: boolean;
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

/** Says that a piece closed with this Escape. */
export const escapes = (event: Event, piece: Element): void => void escaped.set(event, piece);

/** Whether a press on the veil of a layer closes something open in it. */
export const pressCloses = (layer: Element): boolean => [...opened].some((one) => one.pressed && layer.contains(one.piece));

/** Closes with Escape what is on top in a layer, and says whether there was something, also when it closed on its own. */
export function escapeCloses(layer: Element, event: Event): boolean {
	const piece = escaped.get(event);
	if (piece && layer.contains(piece)) return true;
	const top = [...opened].reverse().find((one) => layer.contains(one.piece));
	top?.close();
	return !!top;
}
