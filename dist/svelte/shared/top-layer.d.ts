/** What a person sees of a piece inside the boxes that hold it, from the window, and whether one of them scrolls. */
export interface Boxes {
    left: number;
    top: number;
    right: number;
    bottom: number;
    scrolls: boolean;
}
type Sides = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;
/** The boxes between a piece and the page that scroll or clip, as the one they leave together. Nothing over a layer fixed to the window cuts it. */
export declare function boxesOf(piece: Element): Boxes;
/** Whether a panel at `place` is whole inside its boxes. */
export declare const wholeIn: (place: Sides, seen: Sides) => boolean;
/** Whether nothing of a piece is in sight inside its boxes. */
export declare const outOf: (place: Sides, seen: Sides) => boolean;
/** Takes a panel to the top layer of the browser, over the boxes that hold it, without moving it in the document: the focus, the keys and the theme are those of its place. False in a browser that has none. */
export declare function raise(panel: HTMLElement): boolean;
/** Puts it back in the boxes that hold it. */
export declare const settle: (panel: HTMLElement) => void;
export {};
