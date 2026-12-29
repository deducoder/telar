import '../shared/hold.js';
interface Props {
    /** What is chosen, over the bar. */
    label: string;
    /** The value chosen. Bindable. Without it, it starts at the least one. */
    value?: number;
    /** The least and the most it can be. */
    min?: number;
    max?: number;
    /** How far apart the values where it stops are. With `any` it stays where it is let go. */
    step?: number | 'any';
    /** How its value is written, as in `Field`. */
    type?: 'number' | 'money' | 'percent';
    /** How many decimals it shows. An amount shows the ones of its currency. */
    decimals?: number;
    /** The currency of an amount, like `MXN`. */
    currency?: string;
    /** The words of a value that is not only a number, like «45 min»: they are seen and heard. */
    valueText?: (value: number) => string;
    help?: string;
    /** What is wrong, in the words of the product. It shows at once. */
    error?: string;
    /** It is seen but not moved. */
    disabled?: boolean;
    /** A person let it go in another value: the moment to save it. */
    onchange?: (value: number) => void;
}
declare const Slider: import("svelte").Component<Props, {}, "value">;
type Slider = ReturnType<typeof Slider>;
export default Slider;
