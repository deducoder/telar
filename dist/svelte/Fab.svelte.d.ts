import type { HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'type' | 'hidden' | 'children'> {
    label: string;
    /** The path of the icon, from the iconography of the tokens. */
    icon: string;
    /** Not drawn while the summary bar is visible. */
    hidden?: boolean;
    /** Sit 16 above the tab bar. */
    withTabBar?: boolean;
    /** The container that scrolls the content; the window when it is not given. */
    scroller?: HTMLElement;
}
declare const Fab: import("svelte").Component<Props, {}, "">;
type Fab = ReturnType<typeof Fab>;
export default Fab;
