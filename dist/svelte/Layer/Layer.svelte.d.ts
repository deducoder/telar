/** The element an address's `#hash` names, if it names one; a hash that is not well written names none. */
export declare function placeOf(hash: string): HTMLElement | null;
/** Whether the last thing the person did was press a key, not touch or click. */
export declare const byKeyboard: () => boolean;
/** Where the page is scrolled to, also while an open layer pins the body and `scrollY` reads 0. */
export declare const pagePlace: () => {
    left: number;
    top: number;
};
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
     * `sheet` rises from below on a phone and fades up on desktop, as 05b Sheets sets it; `panel` always fades up,
     * as a dialog does. Without it the layer just appears.
     */
    motion?: 'sheet' | 'panel';
    children: Snippet;
}
declare const Layer: import("svelte").Component<Props, {}, "open">;
type Layer = ReturnType<typeof Layer>;
export default Layer;
