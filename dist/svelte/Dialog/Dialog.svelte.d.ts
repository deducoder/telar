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
    onconfirm?: () => void;
    oncancel?: () => void;
}
declare const Dialog: import("svelte").Component<Props, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
