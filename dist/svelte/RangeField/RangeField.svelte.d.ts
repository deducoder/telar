import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';
interface Props {
    start?: string;
    end?: string;
    startLabel: string;
    endLabel: string;
    /** The word between the two fields, e.g. "to". */
    separator: string;
    /** What is wrong, said by the product: the end does not go after the start. */
    error: string;
    /** The product sets it when the form is sent, so the error shows even if the second field was never left. */
    submitted?: boolean;
    type?: HTMLInputAttributes['type'];
    /** Optional icon drawn inside both fields. */
    icon?: Snippet;
}
declare const RangeField: import("svelte").Component<Props, {}, "start" | "end">;
type RangeField = ReturnType<typeof RangeField>;
export default RangeField;
