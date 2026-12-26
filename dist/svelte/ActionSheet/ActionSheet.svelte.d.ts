import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Action {
    value: string;
    label: string;
    danger?: boolean;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon?: string;
    /** Shown but not available now: muted, focusable and announced as disabled; choosing it does nothing. */
    off?: boolean;
    /** Why an action is off, on a second line. */
    reason?: string;
}
interface Props {
    actions: Action[];
    title: string;
    closeLabel: string;
    label: string;
    trigger: Snippet;
    triggerClass?: string;
    open?: boolean;
    onselect?: (value: string) => void;
    /** @internal Only for HeadPill: the product that uses it is not told that ActionSheet leaves. Not public API. */
    internalUse?: boolean;
}
declare const ActionSheet: import("svelte").Component<Props, {}, "open">;
type ActionSheet = ReturnType<typeof ActionSheet>;
export default ActionSheet;
