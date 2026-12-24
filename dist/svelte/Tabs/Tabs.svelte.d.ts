import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Tab {
    label: string;
    /** What is seen under the tabs while this one is the current. */
    content: Snippet;
}
interface Props {
    tabs: Tab[];
    /** Index of the tab whose content is seen; the first one when it is none of them. */
    current?: number;
    /** The name of the tabs for a screen reader. */
    label: string;
    /** The person went to another tab. */
    onchange?: (index: number) => void;
}
declare const Tabs: import("svelte").Component<Props, {}, "current">;
type Tabs = ReturnType<typeof Tabs>;
export default Tabs;
