import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    /** What a screen reader calls it. It is not drawn: the title a person sees goes in `header`. */
    label: string;
    /** `alertdialog` for what has to be answered before going on: a screen reader tells it as an alert, with its content. */
    role?: 'dialog' | 'alertdialog';
    /** How wide it is, in px; never wider than the window less 24 at each side. */
    width?: number;
    /** Before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'veil') => boolean | void;
    /** Over the content, in sight while it scrolls; in a low window it scrolls too. */
    header?: Snippet;
    /** What scrolls when it does not fit in the window; in a low window, the whole dialog. */
    children: Snippet;
    /** Under the content, in sight while it scrolls; in a low window it scrolls too. */
    footer?: Snippet;
}
declare const Dialog: import("svelte").Component<Props, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
