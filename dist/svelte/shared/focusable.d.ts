/**
 * What a person can reach with the keyboard inside a layer, in its order: the controls and the elements that ask for a tab stop, but not what
 * is taken from Tab, off, not drawn, inert or hidden from a screen reader.
 */
export declare function focusable(layer: Element): HTMLElement[];
/** Says who takes the place of a control that leaves the page: a layer that it opened gives the focus back to that one. It is asked then, not now. */
export declare const leaveTo: (gone: Element, next: () => HTMLElement | null | undefined) => void;
/** The control itself while it is there, or who took its place. */
export declare function heirOf(one: HTMLElement | null): HTMLElement | null;
