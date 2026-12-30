import type { HTMLSelectAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
    /** A second line in the list of Telar: what it does or, while it is `disabled`, why it cannot be chosen. */
    detail?: string;
    /** The drawing of an icon at its start. */
    icon?: string;
    disabled?: boolean;
    /** The name of its group: the options that follow each other with the same one go under it. */
    group?: string;
}
interface Props extends Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'size' | 'class' | 'onchange' | 'children'> {
    options: Option[];
    /** The `value` of the option chosen; `null` while nothing is. It can start as `undefined`. */
    value?: string | null;
    /** Its name, over the field. The loose form does not show it: a screen reader hears it, and what is next to it says it. */
    label: string;
    /** The loose form: only its value and its arrow, for a row, a bar or a header. */
    compact?: boolean;
    /** Where the list of the loose form lines up with it. Without it, at its start; in a row (`ListItem` or `t-line`), at its end. A field is as wide as its list. */
    align?: 'start' | 'center' | 'end';
    /** What it says while nothing is chosen. */
    placeholder?: string;
    /** What it says while it has no options, when it is off. */
    emptyLabel?: string;
    /** The drawing of an icon at the start, while the option chosen brings none. */
    icon?: string;
    /** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
    small?: boolean;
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
