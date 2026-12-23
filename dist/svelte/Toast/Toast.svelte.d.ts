import '../shared/hold.js';
interface Message {
    id: string | number;
    /** `ok` and `error` are the old names of `success` and `danger`, until v0.16.0. */
    tone: 'success' | 'info' | 'warning' | 'danger' | 'ok' | 'error';
    text: string;
}
interface Props {
    toast: Message | null;
    ondismiss?: (id: Message['id']) => void;
}
declare const Toast: import("svelte").Component<Props, {}, "">;
type Toast = ReturnType<typeof Toast>;
export default Toast;
