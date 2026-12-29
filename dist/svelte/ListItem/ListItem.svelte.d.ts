import '../shared/hold.js';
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
}
declare const ListItem: import("svelte").Component<Props, {}, "">;
type ListItem = ReturnType<typeof ListItem>;
export default ListItem;
