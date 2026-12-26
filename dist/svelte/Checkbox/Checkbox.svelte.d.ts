import '../shared/hold.js';
import { type Snippet } from 'svelte';
import type { HTMLInputAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLInputAttributes, 'checked' | 'type' | 'class' | 'children'> {
    label: string;
    /** A second line under the name: what it does, or why it cannot be touched. */
    detail?: string;
    checked?: boolean;
    disabled?: boolean;
    help?: string;
    /** What is wrong, in the words of the product. It shows after leaving the checkbox or when its form is sent. */
    error?: string;
    /** The product sets it when the form is sent, so the error shows even if nobody touched the checkbox. */
    submitted?: boolean;
    /** The text of the line when it has links, in place of `label`, which a screen reader hears. */
    children?: Snippet;
}
declare const Checkbox: import("svelte").Component<Props, {}, "checked">;
type Checkbox = ReturnType<typeof Checkbox>;
export default Checkbox;
