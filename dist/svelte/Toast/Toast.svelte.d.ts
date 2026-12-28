import '../shared/hold.js';
interface Message {
    id: string | number;
    tone: 'success' | 'info' | 'warning' | 'danger';
    text: string;
}
interface Props {
    toast: Message | null;
    ondismiss?: (id: Message['id']) => void;
}
declare const Toast: import("svelte").Component<Props, {}, "">;
type Toast = ReturnType<typeof Toast>;
export default Toast;
