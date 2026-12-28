/**
 * Calls `onscroll` once for each time a person scrolls what holds `piece`: with a finger, the wheel, the keys or the bar at the side. What the
 * browser or a script scrolls on its own is not one, as to show a field or for a keyboard, and neither is what scrolls inside the piece or a
 * page made bigger with two fingers. What it returns stops it.
 */
export declare function onPersonScroll(piece: Element, onscroll: () => void): () => void;
