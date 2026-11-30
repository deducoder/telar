import '../shared/hold.js';
interface Item {
    href: string;
    label: string;
    /** The path of the icon, from the iconography of the tokens. */
    icon: string;
    /** What waits for the person here. Shown up to 99+; nothing for 0. */
    count?: number;
    /** The full sentence of the count for a screen reader, e.g. "3 pending". */
    countLabel?: string;
    /** The page where the person is. */
    current?: boolean;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
interface Group {
    name: string;
    items: Item[];
}
interface Props {
    /** What the navigation is for a screen reader. */
    label: string;
    /** The identity at the top: the name of the business and its plan. Never an avatar. */
    name: string;
    plan: string;
    groups: Group[];
    /** The account, at the bottom: it never moves. */
    account: Item;
    /** What the top button says while the navigation is open and while it is collapsed. */
    collapseLabel: string;
    expandLabel: string;
    /** Where the choice of the person is kept on this device. */
    storageKey: string;
    /**
     * Whether the navigation is collapsed. Without a value it follows the choice kept, or the window: open from 1280,
     * collapsed from 1024 to 1279. A product that sets it, for example to make room for a side panel, is not a choice.
     */
    collapsed?: boolean;
}
declare const SideNav: import("svelte").Component<Props, {}, "collapsed">;
type SideNav = ReturnType<typeof SideNav>;
export default SideNav;
