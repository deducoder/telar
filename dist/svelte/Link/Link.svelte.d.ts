import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLAnchorAttributes, 'class' | 'href' | 'children'> {
    /** Where it leads. What changes something is a button. */
    href: string;
    /** What it says: the place it leads to. */
    children: Snippet;
}
declare const Link: import("svelte").Component<Props, {}, "">;
type Link = ReturnType<typeof Link>;
export default Link;
