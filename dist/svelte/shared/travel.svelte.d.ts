/**
 * Which way the indicator of a control travels, `r` or `l`, as its `data-dir`. `shown` tells the place it is at. When it is at none,
 * `undefined` goes on later from the last place it had, and `null` forgets it: the indicator then comes from nowhere. It changes with
 * `--shown`, so its leading edge is the one that leaves first.
 */
export declare function travel(shown: () => number | null | undefined): {
    readonly dir: 'r' | 'l';
};
