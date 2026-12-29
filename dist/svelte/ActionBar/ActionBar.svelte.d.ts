import '../shared/hold.js';
interface Action {
    /** What it does, in one verb: «Exportar». It is always drawn, and it is what a screen reader says. */
    label: string;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon: string;
    onclick?: () => void;
    /** It does not apply to what is chosen: it is drawn off in its place and does nothing. */
    disabled?: boolean;
}
interface Props {
    /** What can be done with what is chosen, in the order it is seen. */
    actions: Action[];
    /** Something is chosen: the bar is in view. */
    open?: boolean;
    /** What a screen reader calls the bar: «Con lo elegido». */
    label: string;
    /** The text of the button that opens the other actions: «Más». It is needed with four actions or more. */
    moreLabel?: string;
    /** What scrolls under the bar, when it is not the page. */
    scroller?: HTMLElement;
}
declare const ActionBar: import("svelte").Component<Props, {}, "">;
type ActionBar = ReturnType<typeof ActionBar>;
export default ActionBar;
