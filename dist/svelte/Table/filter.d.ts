import type { ComponentProps } from 'svelte';
import type Select from '../Select/Select.svelte';
/** By what the rows are filtered, as in `Toolbar`: the product gives both the same ones. */
export interface Filter<R = any> {
    /** Its name in `chosen`, and the property of each row that it looks at. */
    key: string;
    /** What it filters by: «Categoría». */
    label: string;
    /** What it says while nothing is chosen, and what takes the filter off: «Todas las categorías». */
    all: string;
    /** What can be chosen, as in `Select`. */
    options: ComponentProps<typeof Select>['options'];
    /** The `value` of the option of each row, when it is not in its `key`. */
    of?: (row: R) => string;
}
/** What is chosen in each filter, by its `key`; `null` or nothing while all are seen. */
export type Chosen = Record<string, string | null>;
/** The filters that have something chosen. */
export declare const filtersOn: <R>(filters: Filter<R>[], chosen: Chosen) => Filter<R>[];
/** The rows that all of the filters leave. */
export declare function leftBy<R>(rows: R[], filters: Filter<R>[], chosen: Chosen): R[];
