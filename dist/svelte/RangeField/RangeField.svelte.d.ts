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
    /** What is wrong, said by the product: the end goes before the start. */
    error: string;
    /** The product sets it when the form is sent, so the error shows even if the second field was never left. */
    submitted?: boolean;
    /** What is wrong for a reason only the product knows, such as two shifts that overlap. While it is set, both fields are red and it is the message under them, over `error`. */
    invalid?: string;
    /** The name the start is sent with in its form, also without JavaScript. */
    startName?: string;
    /** The name the end is sent with in its form, also without JavaScript. */
    endName?: string;
    type?: HTMLInputAttributes['type'];
    /** Optional icon drawn inside both fields. */
    icon?: Snippet;
}
declare const RangeField: import("svelte").Component<Props, {}, "start" | "end">;
type RangeField = ReturnType<typeof RangeField>;
export default RangeField;
