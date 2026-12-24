import '../shared/hold.js';
interface Props {
    /** The time, as `HH:MM`. Emptied, it is `null`. */
    value?: string | null;
    label: string;
    /** Every how many minutes there is a time to choose, from the start of each hour. */
    step?: 1 | 5 | 10 | 15 | 20 | 30;
    /** The first and the last time that can be chosen, as `HH:MM`. */
    min?: string;
    max?: string;
    /** The name the time is sent with in its form, also without JavaScript. */
    name?: string;
    /** The id of its form, when it is not inside it. */
    form?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
}
declare const TimePicker: import("svelte").Component<Props, {}, "value">;
type TimePicker = ReturnType<typeof TimePicker>;
export default TimePicker;
