import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    open?: boolean;
    /** The name of what is behind the page, for a screen reader. */
    label: string;
    /** The name of the edge of the page that closes it. */
    closeLabel: string;
    /** What the page moves aside to show: the contents of the site. */
    behind: Snippet;
    /** The page, with its top bar. */
    children: Snippet;
}
declare const Drawer: import("svelte").Component<Props, {}, "open">;
type Drawer = ReturnType<typeof Drawer>;
export default Drawer;
