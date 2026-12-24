/** What an arrow moves: what the title says. */
export type Step = 'month' | 'year' | 'years';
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
    /** The names of the arrows, from what they move: a month, a year or 20 years. */
    prevLabel: (step: Step) => string;
    nextLabel: (step: Step) => string;
    /** A day was touched, also one of the months next to the one that is seen. */
    onpick?: (day: string) => void;
}
declare const Calendar: import("svelte").Component<Props, {
    start: () => void;
    focus: () => void;
}, "">;
type Calendar = ReturnType<typeof Calendar>;
export default Calendar;
