import '../shared/hold.js';
interface Props {
    /** The day that is chosen, as `YYYY-MM-DD`. */
    value?: string | null;
    /** The language of the names of the months and the days. */
    locale: string;
}
declare const Calendar: import("svelte").Component<Props, {
    start: () => void;
    focus: () => void;
}, "">;
type Calendar = ReturnType<typeof Calendar>;
export default Calendar;
