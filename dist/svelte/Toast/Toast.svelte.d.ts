import '../shared/hold.js';
interface Message {
    id: string | number;
    tone: 'ok' | 'info' | 'error';
    text: string;
    undoLabel?: string;
    onundo?: () => void;
}
interface Props {
    toast: Message | null;
    ondismiss?: (id: Message['id']) => void;
}
declare const Toast: import("svelte").Component<Props, {}, "">;
type Toast = ReturnType<typeof Toast>;
export default Toast;
