import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children'> {
    variant?: 'primary' | 'tonal' | 'secondary' | 'destructive' | 'text';
    block?: boolean;
    small?: boolean;
    /** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
    busy?: boolean;
    /** The verb in gerund ("Guardando") the label becomes while busy; without it the label stays. */
    busyLabel?: string;
    children: Snippet;
}
declare const Button: import("svelte").Component<Props, {}, "">;
type Button = ReturnType<typeof Button>;
export default Button;
