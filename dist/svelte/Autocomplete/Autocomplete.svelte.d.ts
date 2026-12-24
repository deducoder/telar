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
}
declare const Autocomplete: import("svelte").Component<Props, {}, "value">;
type Autocomplete = ReturnType<typeof Autocomplete>;
export default Autocomplete;
