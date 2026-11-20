import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    onclose?: () => void;
    role?: 'dialog' | 'alertdialog';
    label?: string;
    labelledby?: string;
    describedby?: string;
    class?: string;
    style?: string;
    /** Return `false` to keep the layer open when someone tries to close it. */
    beforeclose?: () => boolean;
    from?: 'right';
    /** `sheet` rises from below and goes back down, as 05b Sheets sets it; without it the layer just appears. */
    motion?: 'sheet';
    children: Snippet;
}
declare const Layer: import("svelte").Component<Props, {}, "open">;
type Layer = ReturnType<typeof Layer>;
export default Layer;
