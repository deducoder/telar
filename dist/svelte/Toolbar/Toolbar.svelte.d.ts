import '../shared/hold.js';
import type { ComponentProps, Snippet } from 'svelte';
import Select from '../Select/Select.svelte';
interface View {
    value: string;
    /** The name of the button for a screen reader: it has an icon and no text. */
    label: string;
    /** The path of the icon, from the iconography of the tokens. */
    icon: string;
}
interface Filter {
    /** Its name in `chosen`. */
    key: string;
    /** What it filters by, for a screen reader: «Categoría». */
    label: string;
    /** What it says while nothing is chosen, and the first of its list, which takes the filter off: «Todas las categorías». */
    all: string;
    /** What can be chosen, as in `Select`. */
    options: ComponentProps<typeof Select>['options'];
}
interface Props {
    /** The placeholder and the name of the search. */
    searchLabel: string;
    search?: string;
    /** What the views control is for a screen reader. */
    viewsLabel?: string;
    /** The views the person switches between, like a list and a grid. Without them there is no control. */
    views?: View[];
    view?: string;
    /** What the list is filtered by, next to the search: each one is a `Select`. */
    filters?: Filter[];
    /** What is chosen in each filter, by its `key`; `null` or nothing while all are seen. */
    chosen?: Record<string, string | null>;
    /** What the filters are for a screen reader. */
    filtersLabel?: string;
    /** The button that takes every filter off, seen while one is on. */
    clearLabel?: string;
    /** The pills, in their own row under the search. */
    pills?: Snippet;
    onsearch?: (value: string) => void;
    onview?: (value: string) => void;
    /** Receives what is chosen in every filter. */
    onfilter?: (chosen: Record<string, string | null>) => void;
}
declare const Toolbar: import("svelte").Component<Props, {}, "search" | "chosen" | "view">;
type Toolbar = ReturnType<typeof Toolbar>;
export default Toolbar;
