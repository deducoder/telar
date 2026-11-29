import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Column {
    key: string;
    label: string;
    /** The numbers of the column align to the right. */
    numeric?: boolean;
}
interface Row {
    id: string;
    href: string;
    /** The text of each cell, by the key of its column. The first column is the main one. */
    cells: Record<string, string>;
    /** A short line under the main cell, like a code. */
    note?: string;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
interface Props {
    columns: Column[];
    rows: Row[];
    /** The `grid-template-columns` of the head and of every row, one track per column and, if there is one, one for the end of the row. */
    cols: string;
    /** What the list is for a screen reader. */
    label: string;
    /** The `id` of the selected row. */
    current?: string;
    /** At the end of each row. Without it, a chevron. */
    end?: Snippet<[Row]>;
    onopen?: (id: string) => void;
}
declare const WideRows: import("svelte").Component<Props, {}, "">;
type WideRows = ReturnType<typeof WideRows>;
export default WideRows;
