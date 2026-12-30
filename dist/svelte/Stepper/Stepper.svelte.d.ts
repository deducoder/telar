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
    /** With `variant="field"`, 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
    small?: boolean;
    decreaseLabel: string;
    increaseLabel: string;
    /** Label of the button that replaces "less" at the minimum of a small stepper with `onremove`. */
    removeLabel?: string;
    /** What a small stepper says when it reaches its max, e.g. "Max 2"; it is read aloud, not shown. */
    maxText?: string;
    /** The name of the field, over the control. A small stepper lives in a line that has its name: there it is only read aloud. */
    label?: string;
    /** What the help says at the maximum or, as an error, with a number out of the range, e.g. "From 1 to 10.". */
    rangeText?: string;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** What is wrong, in the words of the product. It shows at once. */
    error?: string;
    /** What it is doing while the product checks the number. */
    checking?: string;
    /** What the product found when it checked. It goes when the number changes. */
    success?: string;
    onremove?: () => void;
    /** Sends the number in its form: through a hidden input or, in a field without script, as it was typed. */
    name?: string;
}
declare const Stepper: import("svelte").Component<Props, {}, "value">;
type Stepper = ReturnType<typeof Stepper>;
export default Stepper;
