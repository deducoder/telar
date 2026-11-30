import '../shared/hold.js';
interface Tab {
    href: string;
    label: string;
    /** The path of the icon, from the iconography of the tokens. */
    icon: string;
    /** What waits for the person here. Shown up to 9+; nothing for 0. */
    count?: number;
    /** The full sentence of the count for a screen reader, e.g. "12 pending". */
    countLabel?: string;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
interface Props {
    tabs: Tab[];
    /** Index of the tab where the person is. */
    current: number;
    label: string;
    /** The container that scrolls the content; the window when it is not given. */
    scroller?: HTMLElement;
    onselect?: (index: number) => void;
    onreselect?: (index: number) => void;
}
declare const TabBar: import("svelte").Component<Props, {}, "">;
type TabBar = ReturnType<typeof TabBar>;
export default TabBar;
