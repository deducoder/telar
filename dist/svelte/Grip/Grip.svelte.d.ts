import '../shared/hold.js';
import type { HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'type' | 'aria-label' | 'aria-pressed' | 'children'> {
    /** Label of the handle, e.g. "Move". */
    label: string;
    /** Space lifted the row. */
    onlift?: () => void;
    /** The arrows ask to move the row one place: -1 up, 1 down. */
    onmove?: (step: -1 | 1) => void;
    /** Space or Enter dropped the row where it is. */
    ondrop?: () => void;
    /** Escape asks to put the row back where it was. */
    oncancel?: () => void;
}
declare const Grip: import("svelte").Component<Props, {}, "">;
type Grip = ReturnType<typeof Grip>;
export default Grip;
