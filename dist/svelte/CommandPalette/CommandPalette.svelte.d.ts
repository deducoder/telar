/** Something a person can choose in a command palette: a result, an action or a shortcut. */
export interface PaletteEntry {
    /** What tells it from the others. */
    id: string;
    title: string;
    /** The second line of its row. */
    detail?: string;
    /** The path of its icon, from the iconography of the tokens (a 960-unit icon). */
    icon?: string;
    /** Where it goes: it is then a link. Without it, `onselect` is what runs it. */
    href?: string;
    /** Other names it is found by. */
    names?: string[];
    /** The name of the group a result is read in: "Pages". */
    kind?: string;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
import '../shared/hold.js';
interface Props {
    open?: boolean;
    /** What the palette is for a screen reader, and the name of its field. */
    label: string;
    /** What the empty field says. */
    placeholder: string;
    /** The name of the button that closes it. */
    closeLabel: string;
    /** What is found by writing. */
    items?: PaletteEntry[];
    /** The name of the group of the best result. */
    bestLabel: string;
    /** What is said when nothing matches, with what was written, and the line under it. */
    noResultsLabel: (text: string) => string;
    noResultsHint?: string;
    /** What can be done from here. */
    actions?: PaletteEntry[];
    /** The places offered before anything is written. */
    shortcuts?: PaletteEntry[];
    /** The name of the group of the last results chosen, and where they are kept on this device. */
    recentLabel: string;
    storageKey: string;
    /** The names of the groups of actions and of shortcuts. */
    actionsLabel: string;
    shortcutsLabel: string;
    /** Whether ⌘K and Ctrl+K open it. Only one palette of a screen should answer to them. */
    shortcut?: boolean;
    /** The help of the keys, shown where there is a mouse: "↑↓ move". */
    hints?: string[];
    /** What the person chose; the palette closes by itself. */
    onselect?: (entry: PaletteEntry) => void;
}
declare const CommandPalette: import("svelte").Component<Props, {}, "open">;
type CommandPalette = ReturnType<typeof CommandPalette>;
export default CommandPalette;
