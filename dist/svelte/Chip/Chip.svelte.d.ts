import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What it says: one or two words. One that does not fit is cut. */
    label: string;
    /** Whether the filter is on. Bindable. */
    pressed?: boolean;
    /** It is seen but not touched. */
    disabled?: boolean;
    /** A symbol or an `Avatar` before the text. In a filter that is on, the check takes its place. */
    start?: Snippet;
}
declare const Chip: import("svelte").Component<Props, {}, "pressed">;
type Chip = ReturnType<typeof Chip>;
export default Chip;
