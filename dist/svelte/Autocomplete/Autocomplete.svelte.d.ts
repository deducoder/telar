import type { HTMLInputAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
}
interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class' | 'list'> {
    /** What can be chosen. With `onsearch`, what the product found. */
    options: Option[];
    /** The `value` of the option chosen; `null` with none. */
    value?: string | null;
    /** The name of the field, and of its list. */
    label: string;
    /** What the list says when no option has what was typed, in the words of the product. */
    emptyLabel: (text: string) => string;
    /** How many options there are, in the words of the product, for a screen reader: `4 ciudades`. */
    countLabel: (count: number) => string;
    /** The name of the button that leaves the field empty. */
    clearLabel: string;
    /** Hears what is typed, for options that come from a server: the list then shows the `options` it is given, as they are. */
    onsearch?: (text: string) => void;
    /** What the list says while the product looks and there is nothing to show yet: `Buscando ciudades…`. */
    searching?: string;
    /** The name of what is chosen, when it is not among the `options`. */
    valueLabel?: string;
    /** 32 on a computer with a mouse, for a tool bar or the filters of a table. On a screen that is touched it stays as any field. */
    small?: boolean;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** What is wrong, in the words of the product. It shows after leaving the field or when its form is sent. */
    error?: string;
    /** What it is doing while the product checks what was chosen. */
    checking?: string;
    /** What the product found when it checked, only when the person could not know. It goes when the field is typed in again. */
    success?: string;
    /** The product sets it when the form is sent, so the error shows even if nobody touched the field. */
    submitted?: boolean;
}
declare const Autocomplete: import("svelte").Component<Props, {}, "value">;
type Autocomplete = ReturnType<typeof Autocomplete>;
export default Autocomplete;
