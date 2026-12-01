import '../shared/hold.js';
interface Item {
    id: string;
    label: string;
    detail?: string;
}
interface Props {
    items: Item[];
    /** Label of the handle, e.g. "Move". */
    moveLabel: string;
    /** The drag help, shown under the list when it has two or more items. */
    help: string;
    /** The sentence read after a move, e.g. "Item one, position 3 of 8". */
    announce: (item: Item, position: number, total: number) => string;
    /** The container that scrolls the list; the window when it is not given. */
    scroller?: HTMLElement;
    onreorder?: (items: Item[]) => void;
}
declare const Sortable: import("svelte").Component<Props, {}, "items">;
type Sortable = ReturnType<typeof Sortable>;
export default Sortable;
