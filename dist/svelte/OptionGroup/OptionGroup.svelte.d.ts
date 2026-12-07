import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
    disabled?: boolean;
    /** Swatches: the color of the dot. */
    color?: string;
    /** Tiles: the sample shown above the label. */
    sample?: string;
    /** Tiles: the CSS font family the sample is written in, like `Georgia, serif`. The label stays in Telar's. */
    font?: string;
    /** Rows: the text at the right, like a price or "14 días". */
    trailing?: string;
}
interface Props {
    options: Option[];
    value: string;
    label: string;
    kind?: 'segmented' | 'swatches' | 'tiles' | 'rows';
    onchange?: (value: string) => void;
    /** Sends the value in a form without script. Rows name their radios; the other kinds add a hidden input. */
    name?: string;
}
declare const OptionGroup: import("svelte").Component<Props, {}, "value">;
type OptionGroup = ReturnType<typeof OptionGroup>;
export default OptionGroup;
