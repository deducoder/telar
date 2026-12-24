import '../shared/hold.js';
interface Props {
    /** The day, as `YYYY-MM-DD`. Emptied, it is `null`. */
    value?: string | null;
    label: string;
    /** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
    min?: string;
    max?: string;
    /** The name the day is sent with in its form, also without JavaScript. */
    name?: string;
    /** The id of its form, when it is not inside it. */
    form?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
}
declare const DatePicker: import("svelte").Component<Props, {}, "value">;
type DatePicker = ReturnType<typeof DatePicker>;
export default DatePicker;
