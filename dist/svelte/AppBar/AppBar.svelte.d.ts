import type { Snippet } from 'svelte';
interface Props {
    /** The name of the screen: its `h1`. */
    title: string;
    /** One sentence under the title. */
    subtitle?: string;
    /** A screen opened from another one: the arrow back to `href`, a link read as `label`, which says where it leads. */
    back?: {
        href: string;
        label: string;
    };
    /** What can be done in the screen: the buttons of the product, drawn as given at the end of the line. */
    actions?: Snippet;
}
declare const AppBar: import("svelte").Component<Props, {}, "">;
type AppBar = ReturnType<typeof AppBar>;
export default AppBar;
