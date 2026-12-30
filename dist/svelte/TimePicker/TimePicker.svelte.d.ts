/** Why a field does not take a time: it is not one, it is before the first one or after the last one, or its minutes are not offered. */
export type WhyTime = 'format' | 'min' | 'max' | 'step';
import '../shared/hold.js';
interface Props {
    /** The time, as `HH:MM`. One with seconds is read too, and is `HH:MM` once it is changed. Emptied, it is `null`. */
    value?: string | null;
    label: string;
    /** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
    small?: boolean;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
    error?: string;
    /** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
    submitted?: boolean;
    /** Every how many minutes there is a time to choose, from the start of each hour. */
    step?: 1 | 5 | 10 | 15 | 20 | 30;
    /** The first and the last time that can be chosen, as `HH:MM`. With `max` before `min`, as `18:00` and `02:00`, they cross midnight. */
    min?: string;
    max?: string;
    /** What is wrong with a time the field does not take, in the words of the product. It wins over `error`. */
    invalidText?: (why: WhyTime) => string;
    /** Whether an hour goes from 00 to 23, or has its am or its pm. It only changes how the time is shown, never its `value`; on a phone the device shows it its own way. */
    hourCycle?: 12 | 24;
    /** The name the time is sent with in its form, also without JavaScript. */
    name?: string;
    /** The id of its form, when it is not inside it. */
    form?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    /** What the field says without a time. */
    placeholder?: string;
    /** The name of the button that leaves it empty, which only an `optional` one has. */
    clearLabel?: string;
    /** The names of the columns of the panel. */
    hourLabel?: string;
    minuteLabel?: string;
}
declare const TimePicker: import("svelte").Component<Props, {}, "value">;
type TimePicker = ReturnType<typeof TimePicker>;
export default TimePicker;
