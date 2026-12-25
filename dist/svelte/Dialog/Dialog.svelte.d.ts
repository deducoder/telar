import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    open?: boolean;
    /** What a screen reader calls it. It is not drawn: the title a person sees goes in `header`. */
    label?: string;
    /** `alertdialog` for what has to be answered before going on: a screen reader tells it as an alert, with its content. */
    role?: 'dialog' | 'alertdialog';
    /** How wide it is, in px; never wider than the window less 24 at each side. */
    width?: number;
    /** Before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'veil') => boolean | void;
    /** Over the content, in sight while it scrolls; in a low window it scrolls too. */
    header?: Snippet;
    /** What scrolls when it does not fit in the window; in a low window, the whole dialog. */
    children?: Snippet;
    /** Under the content, in sight while it scrolls; in a low window it scrolls too. */
    footer?: Snippet;
    /** What a question asks. */
    title?: string;
    /** Plain text, or a snippet when the message needs more than text. */
    message?: string | Snippet;
    confirmLabel?: string;
    /** Without it a question has one answer, at full width; Escape and the veil still cancel. */
    cancelLabel?: string;
    destructive?: boolean;
    /** The name of a question for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
    id?: string;
    /** Where confirming sends the fields of the form the question is written in, without checking them, also on a page without JavaScript; with `onconfirm`, a page with JavaScript calls it instead. */
    formaction?: string;
    formmethod?: 'get' | 'post';
    onconfirm?: () => void;
    oncancel?: () => void;
    /** @internal Only for Sheet, SidePanel and SheetDelete, whose questions are of Telar: the product that uses them is not told that the question form leaves. Not public API. */
    internalQuestion?: boolean;
}
/** A dialog has the zones of the product and a name, or it is a question with its answers. */
type Kind = {
    children: Snippet;
    label: string;
    message?: undefined;
} | {
    children?: undefined;
    title: string;
    message: string | Snippet;
    confirmLabel: string;
};
type $$ComponentProps = Props & Kind;
declare const Dialog: import("svelte").Component<$$ComponentProps, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
