import '../shared/hold.js';
import type { HTMLInputAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'role' | 'class' | 'children'> {
    label: string;
    /** A second line under the name: what it does, or why it cannot be touched. */
    detail?: string;
    checked?: boolean;
    disabled?: boolean;
}
declare const Switch: import("svelte").Component<Props, {}, "checked">;
type Switch = ReturnType<typeof Switch>;
export default Switch;
