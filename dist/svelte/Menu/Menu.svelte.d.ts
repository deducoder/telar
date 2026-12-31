import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Item {
    value: string;
    label: string;
    danger?: boolean;
    separated?: boolean;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon?: string;
    /** Whether it is the chosen one, in a menu that is one choice, as by what to sort. Every option of that choice says it. */
    checked?: boolean;
    /** Path data of what marks the chosen one at its end, a check when it is not given. */
    mark?: string;
    /** Shown but not available now: muted, focusable and announced as disabled; choosing it does nothing. */
    off?: boolean;
    /** Why an option is off, on a second line. */
    reason?: string;
    /** Makes the option a link: it renders `<a role="menuitem">` and still closes the menu. */
    href?: string;
    target?: string;
    /** The product's choice for the menu of this link when it is held: `menu` keeps it, `none` takes it away. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
interface Props {
    items: Item[];
    trigger: Snippet;
    label: string;
    triggerClass?: string;
    /** Makes the trigger a link that works without script (like `?whatsapp`); with script, a tap opens the menu instead of going there. */
    triggerHref?: string;
    /** Opens centered under its button, for a button that sits alone in the middle. */
    center?: boolean;
    open?: boolean;
    onselect?: (value: string) => void;
    /** The product's choice for the menu of the trigger that is a link when it is held: `menu` or `none`. Without it, telar.css decides. */
    triggerHold?: 'menu' | 'none';
}
declare const Menu: import("svelte").Component<Props, {}, "open">;
type Menu = ReturnType<typeof Menu>;
export default Menu;
