export declare const GAP = 8;
export type Tip = ReturnType<typeof createTip>;
type Side = 'start' | 'end' | undefined;
/** Something inside a `Tooltip` that has a text of its own: an `IconButton`, with its name, or another `Tooltip`. */
interface Piece {
    at: () => Element | undefined;
    says: () => string;
}
/**
 * What a `Tooltip` keeps of what is inside it. The `IconButton` that is its control says nothing, and gives its name to a `Tooltip` with no
 * text; everything else in `pieces` shows its own text over itself, and the `Tooltip` around does not.
 */
export interface Inside {
    pieces: Set<Piece>;
    /** The control that the text is of, asked now. */
    first: () => Element | undefined;
    /** The same, as last drawn: `undefined` until the document is there to be asked, so the server draws what the browser wakes up. */
    control?: Element | null;
}
export declare const holdTip: (inside: Inside) => Inside;
/** The `Tooltip` around, if there is one, which knows of `piece` while it lives. */
export declare function heldBy(piece: Piece): Inside | undefined;
interface Options {
    /** It has no box around its button to be placed from, and what it says may be long. */
    loose?: boolean;
    /** Whether there is something to say now. */
    can?: () => boolean;
}
/** The text that appears next to a button: when it shows and goes, and where. `button` is what it is next to; `IconButton` and `Tooltip` draw it. */
export declare function createTip(button: () => HTMLElement | undefined, { loose, can }?: Options): {
    readonly open: boolean;
    readonly rests: boolean;
    readonly side: Side;
    readonly below: boolean;
    readonly points: number | undefined;
    readonly over: {
        left: number;
        top: number;
    } | undefined;
    /** Goes on the element of the text. */
    attach(element: HTMLElement): () => undefined;
    /** What its button hears, from itself or from what is around it. */
    enter: (event: Event) => void;
    leave: (event: Event) => void;
    down: (event: Event, own?: boolean) => void;
    release: (event: Event) => void;
    /** The focus of `control`: only the one of the keyboard shows it. */
    focus: (control: Element) => void;
    hide: () => void;
    /** The pointer went from the button to the text: it stays to be read. */
    stay: () => void;
    go: () => void;
};
export {};
