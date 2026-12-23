import type { HTMLInputAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class'> {
    value?: string | null;
    label: string;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** How many characters it has, in the words of the product, from how many are written and its `maxlength`. */
    count?: (written: number, max: number | undefined) => string;
}
declare const Field: import("svelte").Component<Props, {}, "value">;
type Field = ReturnType<typeof Field>;
export default Field;
