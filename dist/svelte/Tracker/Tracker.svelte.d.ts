import '../shared/hold.js';
interface Props {
    /** Where the pill leads: the screen of the process, or the history when there are many. */
    href: string;
    /** The accessible name of the whole pill, like "View status". */
    label: string;
    /** The state in words, like "In progress". When it is ready only this text changes. */
    status: string;
    /** The code of the process. */
    code?: string;
    /** The labels of the steps, in order. */
    steps: string[];
    /** The index of the step the process is at. */
    step: number;
    /** What screen readers hear for the steps, like "Step 2 of 4: In progress". */
    stepsLabel: string;
    /** The process is ready: same color, same size, no icon. */
    ready?: boolean;
    /** Two or more processes: the count in one line and, below, how many are ready. It opens the history. */
    many?: {
        title: string;
        detail: string;
    };
    /** Put it inside the zone of a SummaryBar (its `above` snippet) instead of in a zone of its own. */
    inline?: boolean;
    /** The product's choice for the menu of this link when it is held: `menu` or `none`. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
declare const Tracker: import("svelte").Component<Props, {}, "">;
type Tracker = ReturnType<typeof Tracker>;
export default Tracker;
