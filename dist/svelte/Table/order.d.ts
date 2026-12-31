/** The rows by one of their values, the other way with `down`. Those that have none go last both ways, and two that are worth the same keep their order. */
export declare function ordered<R>(rows: R[], value: (row: R) => unknown, down?: boolean): R[];
