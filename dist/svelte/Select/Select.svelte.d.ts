import type { HTMLSelectAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
    /** Why it cannot be chosen, while it is `disabled`. */
    detail?: string;
    disabled?: boolean;
}
interface Props extends Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'size' | 'class' | 'onchange' | 'children'> {
    options: Option[];
    /** The `value` of the option chosen; `null` while nothing is. It can start as `undefined`. */
    value?: string | null;
    /** Its name, over the field. */
    label: string;
    /** What it says while nothing is chosen. */
    placeholder?: string;
    /** What it says while it has no options, when it is off. */
    emptyLabel?: string;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
    error?: string;
    /** What it is doing while the product checks what was chosen. */
    checking?: string;
    /** What the product found when it checked. It goes when another option is chosen. */
    success?: string;
    /** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
    submitted?: boolean;
    onchange?: (value: string | null) => void;
}
declare const Select: import("svelte").Component<Props, {}, "value">;
type Select = ReturnType<typeof Select>;
export default Select;
