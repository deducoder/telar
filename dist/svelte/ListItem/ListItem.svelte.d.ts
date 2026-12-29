import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** The name of the row. */
    label: string;
    /** A second line, smaller. */
    detail?: string;
    /** What it says at its end: the data, or what was already chosen. */
    value?: string;
    /** Where it leads: the whole row is a link, with its arrow. */
    href?: string;
    /** What it opens, as a sheet: the whole row is a button, with its arrow. */
    onclick?: (event: MouseEvent) => void;
    /** It is seen and cannot be touched. Only for a row that opens something. */
    disabled?: boolean;
    /** What could not be saved from the row, as with a loose `Select`, in the words of the product. It shows under its name. */
    error?: string;
    /** Before the name, what helps to know the row: a symbol or an `Avatar`. */
    start?: Snippet;
    /** At its end, how it is: a `Badge`. In a row that opens nothing, also a loose `Select` or a button. */
    end?: Snippet;
}
declare const ListItem: import("svelte").Component<Props, {}, "">;
type ListItem = ReturnType<typeof ListItem>;
export default ListItem;
