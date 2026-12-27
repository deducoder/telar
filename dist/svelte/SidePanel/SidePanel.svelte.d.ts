import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** Whether the panel is open. */
    open?: boolean;
    /** What the panel is for a screen reader. It is not drawn: the title a person sees goes in `header`. */
    label: string;
    /** How wide it is, in px, while it fits beside the page. */
    width?: number;
    /** Over the content, always in sight. */
    header?: Snippet;
    /** What scrolls when it does not fit in the panel. */
    children: Snippet;
    /** Under the content, always in sight. */
    footer?: Snippet;
}
declare const SidePanel: import("svelte").Component<Props, {}, "open">;
type SidePanel = ReturnType<typeof SidePanel>;
export default SidePanel;
