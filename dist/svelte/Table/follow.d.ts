/**
 * Follows the line of the title of a table, `head`, as the list goes under it. The title goes up with the list and fades with the finger
 * (`--t-table-y` and `--t-table-o`). `change` hears when it is gone, which is when what takes its place comes, and when it is back.
 */
export declare function follow(root: HTMLElement, head: HTMLElement, change: (over: boolean) => void): {
    look: () => void;
    /** Takes the list back to its start. */
    start(): void;
    stop(): void;
};
