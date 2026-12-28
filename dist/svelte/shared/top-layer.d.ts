/** What a person sees of a piece inside the boxes that hold it, from the window, and whether one of them scrolls. */
export interface Boxes {
    left: number;
    top: number;
    right: number;
    bottom: number;
    scrolls: boolean;
}
type Sides = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;
/**
 * How much bigger a piece is drawn than what its own style says: the zoom of what holds it and, out of the top layer, its `scale` too. A
 * place taken from the window is written divided by it, and a size of its own is multiplied by it to compare it with the window.
 */
export declare function scaleOf(piece: HTMLElement): number;
/** Whether it draws nothing out of its box, without an `overflow`. */
export declare const clips: (style: CSSStyleDeclaration) => boolean;
/**
 * The boxes between a piece and the page that scroll or clip, as the one they leave together. Only those that do cut it: an absolute or
 * fixed piece goes out of every box that is not over the one it is placed from.
 */
export declare function boxesOf(piece: Element): Boxes;
/** Whether a panel at `place` is whole inside its boxes. */
export declare const wholeIn: (place: Sides, seen: Sides) => boolean;
/** Whether nothing of a piece is in sight inside its boxes. */
export declare const outOf: (place: Sides, seen: Sides) => boolean;
/** Whether a bar of the page that stays, at an edge of the window or of a box, covers all that is left in sight of a piece. `panel` is over both and does not count. */
export declare function covered(piece: Element, panel: Element): boolean;
/** Takes a panel to the top layer of the browser, over the boxes that hold it, without moving it in the document: the focus, the keys and the theme are those of its place. False in a browser that has none. */
export declare function raise(panel: HTMLElement): boolean;
/** Puts it back in the boxes that hold it. */
export declare const settle: (panel: HTMLElement) => void;
export {};
