export interface Place {
    /** The title is gone, and what takes its place is there. */
    over: boolean;
    /** The title is arriving to the line at the top, or is in it. */
    near: boolean;
    /** It has that line whole. */
    has: boolean;
}
/**
 * Follows the line of the title of a table, `head`, as the list goes under it. The title goes up with the list and fades with the finger
 * (`--t-table-y` and `--t-table-o`), and the pills come after it (`--t-table-p`). `change` hears when it is gone, which is when what takes its place comes, when it is back, and when it is near the line at the top, which it pushes out as it arrives.
 */
export declare function follow(root: HTMLElement, head: HTMLElement, change: (place: Place) => void): {
    look: () => void;
    /** Takes the list back to its start. */
    start(): void;
    stop(): void;
};
