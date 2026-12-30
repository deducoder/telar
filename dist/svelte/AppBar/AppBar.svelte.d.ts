import { type Snippet } from 'svelte';
import '../shared/hold.js';
interface Action {
    /** What it does: the name of its button, and its text in the menu. */
    label: string;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon: string;
    onclick?: () => void;
    /** Leads to another screen: a link, which works without JavaScript. */
    href?: string;
}
interface Props {
    /** The name of the screen: its `h1`. */
    title: string;
    /** One sentence under the title. */
    subtitle?: string;
    /** The state of what the screen shows, under its title, and beside it on a computer: a `Badge`. It is drawn twice, so it carries no `id`. */
    status?: Snippet;
    /** A screen opened from another one: the arrow back to `href`, a link read as `label`, which says where it leads. `name` is the place alone, as a computer writes it: it is part of `label`. */
    back?: {
        href: string;
        label: string;
        name?: string;
    };
    /** What can be done in the screen, the main one first: up to three are in view and, from four on, the first two and a menu with the others. A computer writes the first two. Or the buttons of the product, drawn as given at the end of the line. */
    actions?: Action[] | Snippet;
    /** While the page scrolls, the buttons stay at the top and the title goes with them. */
    sticky?: boolean;
    /** What scrolls the content, when `sticky`: without it, the nearest box that scrolls or the window. */
    scroller?: HTMLElement;
    /** The name of the button that opens the menu. */
    moreLabel?: string;
    /** The name of the buttons as a group, when there are two or more. */
    actionsLabel?: string;
}
declare const AppBar: import("svelte").Component<Props, {}, "">;
type AppBar = ReturnType<typeof AppBar>;
export default AppBar;
