import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    /** What the dialog asks or what its task is: its name for a screen reader, also with a `header` that takes its place. */
    title: string;
    /** The content of a task: with it the dialog no longer asks, and `message` and its answers are not drawn. It is what scrolls. */
    children?: Snippet;
    /** The head of a task, in place of its title. `close` closes the dialog as its close button does. */
    header?: Snippet<[{
        close: () => void;
    }]>;
    /** The foot of a task, always in sight: the decisions of the task, in the order of the product; with the close button, none that only closes. In a line at the right, or all in a column when they do not fit. `close` closes the dialog as its close button does. */
    footer?: Snippet<[{
        close: () => void;
    }]>;
    /** How wide it is, in px, with `children`; never wider than the window less 24 at each side. Without it, as wide as a question. */
    width?: number;
    /** With `children`, before Escape or a tap out of it closes it, with which of the two it was; `false` keeps it open. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'veil') => boolean | void;
    /** The name of the close button at the end of the head of a task; without it there is none. */
    closeLabel?: string;
    /** The task was closed by the person: with its close button, `close`, Escape or a tap out of it. */
    onclose?: () => void;
    /** Sending the fields of a task. With it, or with `formaction`, the task is one form, and the button that sends it is of `type="submit"`. The dialog cancels the native submit and calls it, except for a button with its own `formaction`, which submits natively. The product closes the dialog. */
    onsubmit?: (event: SubmitEvent) => void;
    /** The task is saving: it does not close or send again until it ends. */
    busy?: boolean;
    /** Plain text, or a snippet when the message needs more than text. */
    message?: string | Snippet;
    confirmLabel?: string;
    /** Without it the dialog has one answer, at full width; Escape and the veil still cancel. */
    cancelLabel?: string;
    destructive?: boolean;
    /** The name of its confirmation for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
    id?: string;
    /** In a question, where confirming sends the fields of the form it is written in, without checking them, also on a page without JavaScript; with `onconfirm`, a page with JavaScript calls it instead. In a task, where its own form goes, once its fields are checked; with `onsubmit`, only without JavaScript. */
    formaction?: string;
    formmethod?: 'get' | 'post';
    onconfirm?: () => void;
    oncancel?: () => void;
}
/** A dialog holds a task or asks a question, which needs what it says and its answer. */
type Kind = {
    children: Snippet;
    message?: undefined;
    confirmLabel?: undefined;
} | {
    children?: undefined;
    message: string | Snippet;
    confirmLabel: string;
};
type $$ComponentProps = Props & Kind;
declare const Dialog: import("svelte").Component<$$ComponentProps, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
