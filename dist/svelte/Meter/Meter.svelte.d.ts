import '../shared/hold.js';
interface Props {
    /** What it measures. */
    label: string;
    /** How much there is. */
    value: number;
    /** Of how much. Reaching it is a limit, not a success: the bar keeps its color. */
    max: number;
    /** How much there is, as it is read («32 de 50»), already written by the product: Telar gives it no format. */
    valueLabel: string;
}
declare const Meter: import("svelte").Component<Props, {}, "">;
type Meter = ReturnType<typeof Meter>;
export default Meter;
