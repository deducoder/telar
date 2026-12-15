/** What the sheets that are open need to know about each other: which are sections and how many. */
export interface Live {
    section: boolean;
    close: () => void;
}
export declare const sections: {
    readonly open: number;
    under: "half" | "full" | undefined;
};
/** Takes a sheet in: a sheet that is not a section closes the others, and a third section closes the second. Returns what takes it out. */
export declare function register(entry: Live): () => void;
/** What a section hands to the sheet that is open under it, so that sheet shows it in its own frame: one sheet, the content changes. */
export interface Hand {
    readonly title: string;
    readonly subtitle?: string;
    readonly backLabel: string;
    readonly doneLabel?: string;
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
    /** The arrow of the head, the veil and Escape: it asks first when there are unsaved changes. */
    back: () => void;
    /** Leaves without asking, even when the section is busy: the sheet under it is closing, or another section takes its place. */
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
    add(hand: Hand, host?: Hand): () => void;
};
