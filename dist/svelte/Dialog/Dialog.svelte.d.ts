import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    title: string;
    /** Plain text, or a snippet when the message needs more than text. */
    message: string | Snippet;
    confirmLabel: string;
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
declare const Dialog: import("svelte").Component<Props, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
