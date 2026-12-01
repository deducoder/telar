import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Column {
    key: string;
    title: string;
    /** How many cards the column has. */
    count: number;
}
interface Props {
    columns: Column[];
    /** What the segmented control is for a screen reader, when the board shows one column. */
    label: string;
    /** The key of the column shown when the board has one. */
    value?: string;
    /** The cards of a column. */
    column: Snippet<[string]>;
}
declare const Board: import("svelte").Component<Props, {}, "value">;
type Board = ReturnType<typeof Board>;
export default Board;
