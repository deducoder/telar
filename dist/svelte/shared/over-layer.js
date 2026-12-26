// The last one that opened is the one on top
const opened = new Set();
// The Escape a piece answered on its own: the layer may hear the same key once the piece is gone
const escaped = new WeakMap();
/** Says that something opened. What it returns says that it closed. */
export function opens(over) {
    opened.add(over);
    return () => void opened.delete(over);
}
/** Says that a piece closed with this Escape. */
export const escapes = (event, piece) => void escaped.set(event, piece);
/** Whether a press on the veil of a layer closes something open in it. */
export const pressCloses = (layer) => [...opened].some((one) => one.pressed && layer.contains(one.piece));
/** Closes with Escape what is on top in a layer, and says whether there was something, also when it closed on its own. */
export function escapeCloses(layer, event) {
    const piece = escaped.get(event);
    if (piece && layer.contains(piece))
        return true;
    const top = [...opened].reverse().find((one) => layer.contains(one.piece));
    top?.close();
    return !!top;
}
