/** Whether the last thing the person did was press a key, not touch or click. */
export declare const byKeyboard: () => boolean;
/** Whether a layer is open: what a shortcut of the page checks before opening another one under or over it. */
export declare const layerIsOpen: () => boolean;
import '../shared/hold.js';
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
    /** The style of the veil, to follow the visible screen like the panel does. */
    veilStyle?: string;
    /** Return `false` to keep the layer open when someone tries to close it. */
    beforeclose?: () => boolean;
    from?: 'right';
    /**
     * `sheet` rises from below on a phone and fades up on desktop, as 05b Sheets sets it; `panel` always fades up,
     * as a dialog does. Without it the layer just appears.
     */
    motion?: 'sheet' | 'panel';
    children: Snippet;
}
declare const Layer: import("svelte").Component<Props, {}, "open">;
type Layer = ReturnType<typeof Layer>;
export default Layer;
