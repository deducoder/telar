import '../shared/hold.js';
import type { HTMLInputAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLInputAttributes, 'value' | 'type' | 'class'> {
    value?: string;
    /** Label of the button while the password is hidden. */
    showLabel: string;
    /** Label of the button while the password is visible. */
    hideLabel: string;
    /** What is wrong, said by the product. It shows after leaving the field or on submit. */
    error?: string;
    /** The product sets it when the form is sent, so the error shows even if the field was never left. */
    submitted?: boolean;
}
declare const PasswordField: import("svelte").Component<Props, {}, "value">;
type PasswordField = ReturnType<typeof PasswordField>;
export default PasswordField;
