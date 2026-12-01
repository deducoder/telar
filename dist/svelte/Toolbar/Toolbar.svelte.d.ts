import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface View {
    value: string;
    /** The name of the button for a screen reader: it has an icon and no text. */
    label: string;
    /** The path of the icon, from the iconography of the tokens. */
    icon: string;
}
interface Props {
    /** The placeholder and the name of the search. */
    searchLabel: string;
    search?: string;
    /** What the views control is for a screen reader. */
    viewsLabel?: string;
    /** The views the person switches between, like a list and a grid. Without them there is no control. */
    views?: View[];
    view?: string;
    /** The pills, in their own row under the search. */
    pills?: Snippet;
    onsearch?: (value: string) => void;
    onview?: (value: string) => void;
}
declare const Toolbar: import("svelte").Component<Props, {}, "view" | "search">;
type Toolbar = ReturnType<typeof Toolbar>;
export default Toolbar;
