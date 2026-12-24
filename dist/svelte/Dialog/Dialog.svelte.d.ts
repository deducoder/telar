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
    /** The foot of a task, always in sight: the buttons the product wants, in its order. `close` closes the dialog as its close button does. */
    footer?: Snippet<[{
        close: () => void;
    }]>;
    /** The name of the close button at the end of the head of a task; without it there is none. */
    closeLabel?: string;
    /** The task was closed by the person: with its close button, `close`, Escape or a tap out of it. */
    onclose?: () => void;
    /** Plain text, or a snippet when the message needs more than text. */
    message?: string | Snippet;
    confirmLabel?: string;
    /** Without it the dialog has one answer, at full width; Escape and the veil still cancel. */
    cancelLabel?: string;
    destructive?: boolean;
    /** The name of its confirmation for a page without JavaScript: the button that asks says it in `popovertarget`. Only with `formaction`. */
    id?: string;
    /** Where confirming sends the fields of the form it is written in, without checking them, also on a page without JavaScript. With `onconfirm`, a page with JavaScript calls it instead. */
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
