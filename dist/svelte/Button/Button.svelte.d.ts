export { faces };
import '../shared/hold.js';
import { type Wait } from '../shared/wait.svelte';
import type { Snippet } from 'svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children'> {
    variant?: 'primary' | 'tonal' | 'secondary' | 'destructive' | 'text';
    /** A text button that removes something: in the color of danger. Only with `variant="text"`; the filled one is `destructive`. */
    danger?: boolean;
    block?: boolean;
    small?: boolean;
    /** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
    busy?: boolean;
    /** The verb in gerund ("Guardando") the label becomes while busy; without it the label stays. The button keeps room for it from the start: it goes always, not only while busy. */
    busyLabel?: string;
    /** It cannot be used: it does not answer, and the keyboard goes past it. A wait is `busy`, which keeps the focus. */
    disabled?: boolean;
    /** Why it cannot be used, under it while it is disabled. Only for a button at full width (`block`). */
    disabledReason?: string;
    children: Snippet;
}
declare const faces: (label: Snippet, wait: Wait, waits: boolean, busyLabel?: string) => ReturnType<import("svelte").Snippet>;
declare const Button: import("svelte").Component<Props, {}, "">;
type Button = ReturnType<typeof Button>;
export default Button;
