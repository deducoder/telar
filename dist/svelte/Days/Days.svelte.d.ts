import '../shared/hold.js';
interface Day {
    /** Two letters, like "Lu". One letter is not enough: Martes and Miércoles would both be M. */
    short: string;
    /** The full name, read by a screen reader and used in the help. */
    name: string;
}
interface Props {
    /** The label of the field. */
    label: string;
    /** The seven days, from Monday to Sunday. */
    days: Day[];
    /** The chosen days, as indexes into `days`. Bind it with `bind:value`. */
    value?: number[];
    /** The words of the help under the days; the product writes them in its language. */
    words: {
        /** Nothing chosen, like "Ningún día". */
        none: string;
        /** All seven, like "Todos los días". */
        all: string;
        /** Three or more days in a row, like "de lunes a viernes". */
        range: (from: string, to: string) => string;
        /** The parts of the sentence, joined the way the language does it: commas and "y". */
        join: (parts: string[]) => string;
    };
    onchange?: (value: number[]) => void;
}
declare const Days: import("svelte").Component<Props, {}, "value">;
type Days = ReturnType<typeof Days>;
export default Days;
