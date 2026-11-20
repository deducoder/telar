interface Props {
    /** There is a selection to summarize. The bar is not there without one. */
    visible: boolean;
    /** The count, e.g. "2 items". */
    title: string;
    /** The total, e.g. "$145.00". */
    detail?: string;
    actionLabel: string;
    disabled?: boolean;
    /** Why the action is not available. The summary stays. */
    disabledReason?: string;
    /** Lift the bar 16 above the tab bar. */
    withTabBar?: boolean;
    onaction?: () => void;
}
declare const SummaryBar: import("svelte").Component<Props, {}, "">;
type SummaryBar = ReturnType<typeof SummaryBar>;
export default SummaryBar;
