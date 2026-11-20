import type { Snippet } from 'svelte';
interface Item {
    value: string;
    label: string;
    danger?: boolean;
    separated?: boolean;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon?: string;
}
interface Props {
    items: Item[];
    trigger: Snippet;
    label: string;
    triggerClass?: string;
    open?: boolean;
    onselect?: (value: string) => void;
}
declare const Menu: import("svelte").Component<Props, {}, "open">;
type Menu = ReturnType<typeof Menu>;
export default Menu;
