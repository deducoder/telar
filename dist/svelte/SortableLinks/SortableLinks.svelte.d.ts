import '../shared/hold.js';
interface Item {
    id: string;
    label: string;
    /** A second line under the label. */
    detail?: string;
    href: string;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
interface Props {
    items: Item[];
    /** Label of the handle, e.g. "Move". */
    moveLabel: string;
    /** The sentence read after a move, e.g. "Item one, position 3 of 8". */
    announce: (item: Item, position: number, total: number) => string;
    /** The text under the list that says in which order it is shown. */
    help?: string;
    /** The new order, when a row is dropped. */
    onreorder?: (items: Item[]) => void;
}
declare const SortableLinks: import("svelte").Component<Props, {}, "items">;
type SortableLinks = ReturnType<typeof SortableLinks>;
export default SortableLinks;
