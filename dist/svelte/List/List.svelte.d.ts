import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** Over the list, where its box starts. It also names it for a screen reader. */
    title?: string;
    /** What a screen reader calls it when it has no `title`. */
    label?: string;
    /** With no background of its own, for a list inside a sheet or a card. */
    plain?: boolean;
    /** Its rows: each one a `ListItem`, a `Switch`, or a `Popover` whose button is the whole row. */
    children?: Snippet;
}
declare const List: import("svelte").Component<Props, {}, "">;
type List = ReturnType<typeof List>;
export default List;
