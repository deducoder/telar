import '../shared/hold.js';
import type { HTMLInputAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'role' | 'class' | 'children'> {
    label: string;
    /** A second line under the name: what it does, or why it cannot be touched. */
    detail?: string;
    checked?: boolean;
    disabled?: boolean;
    /** What is wrong, in the words of the product. It shows at once under the second line, since a switch applies when it is touched. */
    error?: string;
}
declare const Switch: import("svelte").Component<Props, {}, "checked">;
type Switch = ReturnType<typeof Switch>;
export default Switch;
