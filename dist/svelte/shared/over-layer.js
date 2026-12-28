import { listIsOpen } from './own-list';
// The last one that opened is the one on top
const opened = new Set();
// The Escape a piece answered on its own: the layer may hear the same key once the piece is gone
const escaped = new WeakMap();
/** Says that something opened. What it returns says that it closed. */
export function opens(over) {
    opened.add(over);
    return () => void opened.delete(over);
}
/** Says that a `select` draws its list in the page: it counts while it is open. What it returns says that it no longer does. */
export const opensOwn = (piece) => opens({ piece, close() { }, pressed: true, own: true });
const isOpen = (one) => !one.own || listIsOpen(one.piece);
/** Says that a piece closed with this Escape. */
export const escapes = (event, piece) => void escaped.set(event, piece);
/** Whether a press on the veil of a layer closes something open in it. */
export const pressCloses = (layer) => [...opened].some((one) => one.pressed && layer.contains(one.piece) && isOpen(one));
/** Closes with Escape what is on top in a layer, and says whether there was something, also when it closed on its own. The browser needs its key to close the list of a `select`. */
export function escapeCloses(layer, event) {
    const piece = escaped.get(event);
    if (piece && layer.contains(piece)) {
        event.preventDefault();
        return true;
    }
    const inside = [...opened].reverse().filter((one) => layer.contains(one.piece) && isOpen(one));
    // A `select` is known since it is in the page, so the box that holds it may have opened later: its open list is over it
    const top = inside.find((one) => one.own) ?? inside[0];
    if (!top?.own)
        event.preventDefault();
    top?.close();
    return !!top;
}
