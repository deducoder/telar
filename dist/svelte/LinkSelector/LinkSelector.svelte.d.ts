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
}
declare const LinkSelector: import("svelte").Component<Props, {}, "">;
type LinkSelector = ReturnType<typeof LinkSelector>;
export default LinkSelector;
