/** Whether the last thing the person did was press a key, not touch or click. */
export declare const byKeyboard: () => boolean;
/** Whether a layer is open: what a shortcut of the page checks before opening another one under or over it. */
export declare const layerIsOpen: () => boolean;
/** Whether the layer on top is over a piece: neither the one that holds it nor one that opened inside it. */
export declare function isUnder(piece: Element): boolean;
import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    onclose?: () => void;
    role?: 'dialog' | 'alertdialog';
    label?: string;
    labelledby?: string;
    describedby?: string;
    /** The id of the panel, for what takes its name from it. */
    id?: string;
    class?: string;
    style?: string;
    /** The style of the veil, to follow the visible screen like the panel does. */
    veilStyle?: string;
    /**
     * A strip of the panel's colour, still and fixed on the bottom edge between the veil and the panel. Safari of an iPhone
     * paints its bottom bar with what reaches that edge and leaves out what moves with `transform`, so while a panel rises
     * the bar would take the veil.
     */
    floor?: boolean;
    /** Return `false` to keep the layer open when someone tries to close it: with a tap on the veil or with Escape. */
    beforeclose?: (by: 'veil' | 'escape') => boolean;
    from?: 'right';
    /**
     * `sheet` rises from below, as 05b Sheets sets it; `panel` fades up,
     * as a dialog does. Without it the layer just appears.
     */
    motion?: 'sheet' | 'panel';
    children: Snippet;
}
declare const Layer: import("svelte").Component<Props, {}, "open">;
type Layer = ReturnType<typeof Layer>;
export default Layer;
