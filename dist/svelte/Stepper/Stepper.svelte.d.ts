import '../shared/hold.js';
interface Props {
    value: number;
    min?: number;
    max?: number;
    /** How much one press moves: the previous or next multiple of it, within min and max. */
    step?: number;
    /** The allowed values, like [7, 14, 30]: less and more go through the list, and min and max are its ends. */
    values?: number[];
    variant?: 'default' | 'small' | 'field';
    decreaseLabel: string;
    increaseLabel: string;
    /** Label of the button that replaces "less" at the minimum of a small stepper with `onremove`. */
    removeLabel?: string;
    /** What a small stepper says when it reaches its max, e.g. "Max 2"; it is read aloud, not shown. */
    maxText?: string;
    /** Label of the field and the range text its help shows, e.g. "From 1 to 10.". */
    label?: string;
    rangeText?: string;
    onremove?: () => void;
    /** Sends the value in a form without script, through a hidden input. */
    name?: string;
}
declare const Stepper: import("svelte").Component<Props, {}, "value">;
type Stepper = ReturnType<typeof Stepper>;
export default Stepper;
