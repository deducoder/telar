interface Props {
    value: number;
    min?: number;
    max?: number;
    variant?: 'default' | 'small' | 'field';
    decreaseLabel: string;
    increaseLabel: string;
    /** Label of the button that replaces "less" at the minimum of a small stepper. */
    removeLabel?: string;
    /** Label of the field and the range text its help shows, e.g. "From 1 to 10.". */
    label?: string;
    rangeText?: string;
    onremove?: () => void;
}
declare const Stepper: import("svelte").Component<Props, {}, "value">;
type Stepper = ReturnType<typeof Stepper>;
export default Stepper;
