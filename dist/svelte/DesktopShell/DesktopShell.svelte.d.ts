import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** The title of the screen, in the header of the main block. */
    title: string;
    /** A page opened from another one: the arrow back at the left of the title, to `href`, read as `label`. */
    back?: {
        href: string;
        label: string;
    };
    /** The side navigation (`SideNav`): the first block. */
    nav: Snippet;
    /** The buttons at the end of the header. */
    actions?: Snippet;
    /** The side panel (`SidePanel`), when there is one: the third block, in the page flow. */
    panel?: Snippet;
    children: Snippet;
}
declare const DesktopShell: import("svelte").Component<Props, {}, "">;
type DesktopShell = ReturnType<typeof DesktopShell>;
export default DesktopShell;
