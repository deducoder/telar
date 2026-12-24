import '../shared/hold.js';
interface Props {
    /** What goes on: «Subiendo 3 fotos». */
    label: string;
    /** How far it is. Without it, how much is left is not known: the bar sweeps its track until there is one. */
    value?: number | null;
    /** Where it ends. */
    max?: number;
    /** How far it is, as it is read («64 %», «Listo»), already written by the product: Telar gives it no format. */
    valueLabel?: string;
    /** What went wrong, in a few words («Se detuvo»). It takes the place of `valueLabel`, and the bar stays where it was. */
    error?: string;
}
declare const Progress: import("svelte").Component<Props, {}, "">;
type Progress = ReturnType<typeof Progress>;
export default Progress;
