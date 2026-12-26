import '../shared/hold.js';
import { type HourCycle } from '../shared/times';
interface Props {
    /** The time that is chosen, as `HH:MM`. Without one the columns are at the time it is, and nothing is chosen. */
    value?: string | null;
    /** The first and the last time that can be chosen, as `HH:MM`. With the last one before the first one, they cross midnight. */
    min?: string;
    max?: string;
    /** Every how many minutes there is a time to choose, from the start of each hour. */
    step: number;
    /** Whether an hour goes from 00 to 23, or has its am or its pm. */
    hourCycle: HourCycle;
    /** The names of the columns. */
    hourLabel: string;
    minuteLabel: string;
    /** What is in the band changed: it is the time that is chosen now, also while a column slides. */
    onpick?: (time: string) => void;
}
declare const TimeColumns: import("svelte").Component<Props, {
    start: () => void;
    /** Gives the focus to the hour. */ focus: () => void | undefined;
}, "">;
type TimeColumns = ReturnType<typeof TimeColumns>;
export default TimeColumns;
