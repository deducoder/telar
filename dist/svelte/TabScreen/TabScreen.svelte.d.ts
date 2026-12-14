import type { ComponentProps, Snippet } from 'svelte';
import TabBar from '../TabBar/TabBar.svelte';
import '../shared/hold.js';
type Bar = ComponentProps<typeof TabBar>;
interface Props {
    /** The name of the tab, the title of its header. */
    title: string;
    /** A page opened from another one, as the sections of a business from its tab: the arrow back over the title, to `href`, read as `label`. The tab bar stays, with its tab marked. */
    back?: {
        href: string;
        label: string;
    };
    /** The right of the header: create alone, or as the left half of the pill (`t-headpill`) with the alternative at its right. A tab screen has no floating button. */
    actions?: Snippet;
    /** The content, under the header: 16 from the sides and 24 between blocks. */
    children: Snippet;
    /** The summary bar of a selection in course (`SummaryBar`): it goes 16 above the tabs and the content stops 24 above it. */
    summary?: Snippet;
    tabs: Bar['tabs'];
    /** Index of the tab where the person is. */
    current: number;
    /** The name of the tab bar for a screen reader. */
    label: string;
    onselect?: Bar['onselect'];
    onreselect?: Bar['onreselect'];
}
declare const TabScreen: import("svelte").Component<Props, {}, "">;
type TabScreen = ReturnType<typeof TabScreen>;
export default TabScreen;
