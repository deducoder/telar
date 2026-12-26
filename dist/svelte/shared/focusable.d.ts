/**
 * What a person can reach with the keyboard inside a layer, in its order: the controls and the elements that ask for a tab stop, but not what
 * is taken from Tab, off, not drawn, inert or hidden from a screen reader.
 */
export declare function focusable(layer: Element): HTMLElement[];
