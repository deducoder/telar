import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    onclose?: () => void;
    role?: 'dialog' | 'alertdialog';
    label?: string;
    labelledby?: string;
    describedby?: string;
    class?: string;
    style?: string;
    children: Snippet;
}
declare const Layer: import("svelte").Component<Props, {}, "open">;
type Layer = ReturnType<typeof Layer>;
export default Layer;
