import '../shared/hold.js';
interface Props {
    /** The day, as `YYYY-MM-DD`. Emptied, it is `null`. */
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
    /** The first and the last day that can be chosen, as `YYYY-MM-DD`. */
    min?: string;
    max?: string;
    /** What is wrong with a day before `min` or after `max`, in the words of the product. It wins over `error`. */
    invalidText?: (why: 'min' | 'max') => string;
    /** What the browser hears of a day the field cannot take, when `invalidText` does not say it. */
    refusedText?: string;
    /** The name the day is sent with in its form, also without JavaScript. */
    name?: string;
    /** The id of its form, when it is not inside it. */
    form?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    /** What the field says without a day. */
    placeholder?: string;
    /** The name of the button that leaves it empty, which only an `optional` one has. */
    clearLabel?: string;
    /** The language of the names of the months and the days. */
    locale?: string;
    /** What touching the month of the calendar does, for a screen reader. */
    yearsLabel?: string;
    /** The names of the arrows of the calendar, from what they move: a month, a year or 20 years. */
    prevLabel?: (step: 'month' | 'year' | 'years') => string;
    nextLabel?: (step: 'month' | 'year' | 'years') => string;
}
declare const DatePicker: import("svelte").Component<Props, {}, "value">;
type DatePicker = ReturnType<typeof DatePicker>;
export default DatePicker;
