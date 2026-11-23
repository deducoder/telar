interface Option {
    value: string;
    label: string;
    disabled?: boolean;
    /** Swatches: the color of the dot. */
    color?: string;
    /** Tiles: the sample shown above the label. */
    sample?: string;
    /** Rows: the text at the right, like a price or "14 días". */
    trailing?: string;
}
interface Props {
    options: Option[];
    value: string;
    label: string;
    kind?: 'segmented' | 'swatches' | 'tiles' | 'rows';
    onchange?: (value: string) => void;
}
declare const OptionGroup: import("svelte").Component<Props, {}, "value">;
type OptionGroup = ReturnType<typeof OptionGroup>;
export default OptionGroup;
