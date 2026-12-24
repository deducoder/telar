export declare function floor(from: number, end?: number): number;
/** What cuts a panel that lives in the content: the box its nearest ancestor scrolls in, or the window, and how far each one is scrolled. */
export declare function around(piece: Element): {
    top: number;
    right: number;
    bottom: number;
    before: number;
};
export declare function opensUp(piece: DOMRect, height: number, gap: number, room?: {
    top: number;
    bottom: number;
    before: number;
}): boolean;
