import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'children' | 'aria-label'> {
    /** The name of the button: its `aria-label` and the text of its tooltip. */
    label: string;
    buttonClass?: string;
    children: Snippet;
}
declare const Tooltip: import("svelte").Component<Props, {}, "">;
type Tooltip = ReturnType<typeof Tooltip>;
export default Tooltip;
