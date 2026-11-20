import type { Snippet } from 'svelte';
interface Action {
    value: string;
    label: string;
    danger?: boolean;
    /** Path data of a 960-unit icon, as in `t-ico`. */
    icon?: string;
}
interface Props {
    actions: Action[];
    title: string;
    closeLabel: string;
    label: string;
    trigger: Snippet;
    triggerClass?: string;
    desktop?: boolean;
    open?: boolean;
    onselect?: (value: string) => void;
}
declare const ActionSheet: import("svelte").Component<Props, {}, "open">;
type ActionSheet = ReturnType<typeof ActionSheet>;
export default ActionSheet;
