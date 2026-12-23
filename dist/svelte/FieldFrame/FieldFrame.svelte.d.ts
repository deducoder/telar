/** What a field answers, in the order that wins. */
export type Answer = 'error' | 'checking' | 'success';
/** What the frame tells the control it holds. */
export interface Framed {
    /** What the field answers now: the control draws its border and says it is invalid. */
    answer?: Answer;
    /** The id of the name, for a control that is not a field of the browser. */
    labelledby?: string;
    /** The ids of what the frame says under the control; none while it says nothing. */
    describedby?: string;
}
import type { Snippet } from 'svelte';
import '../shared/hold.js';
interface Props {
    /** The name of the field. Without it the product writes its own around the piece. */
    label?: string;
    /** The id of the field of the browser that the name is for. Without it the name is only text, and names its control by its id. */
    for?: string;
    /** That it can be left empty, in the words of the product. */
    optional?: string;
    help?: string;
    /** How many characters it has, in the words of the product. */
    count?: string;
    /** What is wrong, in the words of the product. With `true` the control only draws its border, and the product says it. */
    error?: string | boolean;
    children: Snippet<[Framed]>;
}
declare const FieldFrame: import("svelte").Component<Props, {}, "">;
type FieldFrame = ReturnType<typeof FieldFrame>;
export default FieldFrame;
