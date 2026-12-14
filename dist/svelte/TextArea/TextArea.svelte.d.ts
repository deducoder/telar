import '../shared/hold.js';
import type { HTMLTextareaAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLTextareaAttributes, 'value' | 'class'> {
    value?: string;
    /** What is wrong, said by the product: the error border, and the message under it as its description. */
    invalid?: string;
}
declare const TextArea: import("svelte").Component<Props, {}, "value">;
type TextArea = ReturnType<typeof TextArea>;
export default TextArea;
