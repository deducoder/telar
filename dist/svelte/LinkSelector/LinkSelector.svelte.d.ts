import '../shared/hold.js';
interface Link {
    href: string;
    label: string;
}
interface Props {
    links: Link[];
    /** Index of the link of the page that is seen; without it no link is marked and there is no indicator. */
    current?: number;
    label: string;
    /** The container that scrolls the content; the window when it is not given. */
    scroller?: HTMLElement;
    /** Choosing a page replaces the step of the history instead of adding one, for the views of one same page. */
    replace?: boolean;
}
declare const LinkSelector: import("svelte").Component<Props, {}, "">;
type LinkSelector = ReturnType<typeof LinkSelector>;
export default LinkSelector;
