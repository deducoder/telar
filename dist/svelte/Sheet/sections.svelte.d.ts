/** How a person leaves a sheet: Escape, a tap out of it, a pull down, or the close or the arrow that Telar draws. */
export type LeavesBy = 'escape' | 'veil' | 'drag' | 'close';
/** What the sheets that are open need to know about each other: which are sections and how many. */
export interface Live {
    section: boolean;
    /** The sheet it is, and the ones it is written in, from the outermost. */
    readonly id: string;
    readonly within: readonly string[];
    /** What it is as a screen: whether it is still open and what it is written in. */
    readonly hand: Hand;
    close: () => void;
}
export declare const sections: {
    readonly open: number;
    under: "half" | "full" | undefined;
};
/** Whether a section has no place under the open sheet: it holds the sections it shows and the ones drawn as a layer of their own.
 * Of sections written one in the other that open at once, the deepest asks first: the ones it is written in come before it and
 * count, and the ones written in it come after it and do not. */
export declare function full(hand: Hand): boolean;
/** Takes a sheet in: a sheet that is not a section closes the others, but not the sections written in it, which may have opened with it. A section that does not fit is not taken. Returns what takes it out. */
export declare function register(entry: Live): (() => void) | undefined;
/** What a section hands to the sheet that is open under it, so that sheet shows it in its own frame: one sheet, the content changes. */
export interface Hand {
    /** Whether the section is still open: one that leaves in the same change in which another opens no longer counts. */
    readonly open: boolean;
    /** The section it is written in, if any. */
    readonly host?: Hand;
    /** What a screen reader calls the sheet while the section shows. */
    readonly label: string;
    /** The title that Telar draws in the head, when the head is not of the product. */
    readonly title?: string;
    /** The product draws its head: the one of Telar is not shown. */
    readonly free: boolean;
    readonly subtitle?: string;
    readonly backLabel: string;
    readonly doneLabel?: string;
    readonly doneName?: string;
    /** The one action on the right of the head of a section with no check. */
    readonly headAction?: {
        icon: string;
        label: string;
        onclick: () => void;
    };
    /** The id of the form of the section, which its check submits. */
    readonly formId: string;
    readonly busy: boolean;
    /** The section has changes not yet confirmed with its check: a pull down that hides the sheet asks first. */
    readonly dirty: boolean;
    /** The last text field the person typed in on this screen: keeping on editing takes the focus back to it. */
    readonly edited?: HTMLElement;
    readonly off: boolean;
    readonly waiting: boolean;
    /** Where the section drew its content, once it has been taken to the frame. */
    readonly pane?: HTMLElement;
    /** The part of the pane that scrolls. */
    readonly body?: HTMLElement;
    /** What the product wrote over the content and under it, in the frame too. */
    readonly header?: HTMLElement;
    readonly foot?: HTMLElement;
    /** Asks the product whether the person may leave this screen. */
    may: (by: LeavesBy) => boolean;
    /** The arrow of the head and Escape: it asks first. */
    back: (by: LeavesBy) => void;
    /** Leaves without asking, even when the section is busy: the sheet under it is closing. */
    close: () => void;
}
export declare const deck: {
    /** The sections that a sheet shows, the last one on top. */
    handsOf(sheet: string): readonly Hand[];
    /** Whether a sheet that is not a section is open: a section that opens now is handed to it. */
    readonly rooted: boolean;
    /** The dialog of that sheet. */
    readonly panel: HTMLElement | undefined;
    /** «Keep editing» in the notice of a screen: the sheet that shows the sections takes the person back to the nearest screen with a field typed in. */
    resume(): void;
    /** An open sheet takes the sections. Returns what lets go of them: the sections it holds close, deepest first, and a sheet that opened later keeps what it took. */
    claim(sheet: string, dialog: HTMLElement, keepEditing: () => void): () => void;
    /** Hands a section to the open sheet, on top of the others and under the ones written in it, which may have opened with it. Returns what takes it out, or nothing when it does not fit. */
    add(hand: Hand): (() => void) | undefined;
};
