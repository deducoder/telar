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
}
declare const Autocomplete: import("svelte").Component<Props, {}, "value">;
type Autocomplete = ReturnType<typeof Autocomplete>;
export default Autocomplete;
