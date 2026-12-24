import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
    /** A second line under the name: what the option does, or why it cannot be chosen. */
    detail?: string;
    disabled?: boolean;
}
interface Props {
    options: Option[];
    /** The value chosen; `null` while nothing is. It can start as `undefined`. */
    value?: string | null;
    /** The name of the group, over it. */
    label: string;
    help?: string;
    /** Sends what is chosen in a form, also without JavaScript. */
    name?: string;
    onchange?: (value: string) => void;
}
declare const Choice: import("svelte").Component<Props, {}, "value">;
type Choice = ReturnType<typeof Choice>;
export default Choice;
