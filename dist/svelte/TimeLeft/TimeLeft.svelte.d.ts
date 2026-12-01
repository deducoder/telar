import '../shared/hold.js';
interface Props {
    /** Whole minutes left, kept up to date by the product. Zero or less means it expired. */
    minutes: number;
    /** The minutes at or below which the badge becomes a warning. It is the product's, not Telar's. */
    warnAt: number;
    /** The text beside the clock, for example "12 min". */
    label: (minutes: number) => string;
    /** What screen readers hear once, when the warning begins. Defaults to `label`. */
    announce?: (minutes: number) => string;
    /** The text of the muted badge once the time ran out. */
    expiredLabel: string;
}
declare const TimeLeft: import("svelte").Component<Props, {}, "">;
type TimeLeft = ReturnType<typeof TimeLeft>;
export default TimeLeft;
