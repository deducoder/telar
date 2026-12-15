import '../shared/hold.js';
interface Action {
    /** The accessible name of the action: «Más opciones». */
    label: string;
    /** Path data (`d`) of its icon, in the Material viewBox `0 -960 960 960`. */
    icon: string;
    /** Leads to another page: a link (`<a>`), which works without JavaScript. */
    href?: string;
    /** Acts here: the action of the button. */
    onclick?: () => void;
    /** It cannot be used now: it is a disabled button, also when it has `href`. */
    disabled?: boolean;
}
interface Props {
    /** The accessible name of the group: «Acciones de la página». */
    label: string;
    /** The icon actions of the head, two or more, from left to right. */
    actions: Action[];
}
declare const HeadPill: import("svelte").Component<Props, {}, "">;
type HeadPill = ReturnType<typeof HeadPill>;
export default HeadPill;
