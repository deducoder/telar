import type { HTMLButtonAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children' | 'value' | 'onclick' | 'oncopy' | 'aria-label'> {
    /** The text that is copied. */
    value: string;
    /** What the button says and the name a screen reader hears. */
    label: string;
    /** What it says for 2 s once the text is copied. */
    copiedLabel?: string;
    variant?: 'primary' | 'tonal' | 'secondary' | 'text';
    small?: boolean;
    oncopy?: (value: string) => void;
}
declare const CopyButton: import("svelte").Component<Props, {}, "">;
type CopyButton = ReturnType<typeof CopyButton>;
export default CopyButton;
