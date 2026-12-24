import '../shared/hold.js';
interface Props {
    /** The day that is chosen, as `YYYY-MM-DD`. */
    value?: string | null;
    /** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
    min?: string;
    max?: string;
    /** The language of the names of the months and the days. */
    locale: string;
    /** What touching the title does, for a screen reader. */
    yearsLabel: string;
    /** A day was touched, also one of the months next to the one that is seen. */
    onpick?: (day: string) => void;
}
declare const Calendar: import("svelte").Component<Props, {
    start: () => void;
    focus: () => void;
}, "">;
type Calendar = ReturnType<typeof Calendar>;
export default Calendar;
