import '../shared/hold.js';
interface Props {
    /** What it says: one or two words. One that does not fit is cut. */
    label: string;
    /** Whether the filter is on. Bindable. */
    pressed?: boolean;
    /** It is seen but not touched. */
    disabled?: boolean;
}
declare const Chip: import("svelte").Component<Props, {}, "pressed">;
type Chip = ReturnType<typeof Chip>;
export default Chip;
