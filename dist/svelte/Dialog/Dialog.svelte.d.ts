import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    title: string;
    /** Plain text, or a snippet when the message needs more than text. */
    message: string | Snippet;
    confirmLabel: string;
    cancelLabel: string;
    destructive?: boolean;
    onconfirm?: () => void;
    oncancel?: () => void;
}
declare const Dialog: import("svelte").Component<Props, {}, "open">;
type Dialog = ReturnType<typeof Dialog>;
export default Dialog;
