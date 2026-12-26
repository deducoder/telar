import '../shared/hold.js';
import type { HTMLTextareaAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'class'> {
    value?: string;
    /** The name of the field. Without it the product writes its own around the piece. */
    label?: string;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
    count?: (written: number, max: number | undefined) => string;
    /** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
    error?: string;
    /** What it is doing while the product checks what was written. */
    checking?: string;
    /** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
    success?: string;
    /** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
    submitted?: boolean;
    /** What is wrong, at once: the error border, and the message under it as its description. Deprecated: `error` says it after leaving the field. */
    invalid?: string;
}
declare const TextArea: import("svelte").Component<Props, {}, "value">;
type TextArea = ReturnType<typeof TextArea>;
export default TextArea;
