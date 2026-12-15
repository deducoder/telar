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
    /** Rows: why a disabled option cannot be chosen, said at the right instead of its trailing text. A segmented control has no place
     * for it: it leaves out what is not available. */
    reason?: string;
}
interface Props {
    options: Option[];
    value: string;
    label: string;
    kind?: 'segmented' | 'swatches' | 'tiles' | 'rows';
    onchange?: (value: string) => void;
    /** Sends the value in a form, also without script. Every kind draws real radios named by it, so the option is chosen and sent
     * with no script; without a name, swatches, tiles and the segmented control are buttons. */
    name?: string;
}
declare const OptionGroup: import("svelte").Component<Props, {}, "value">;
type OptionGroup = ReturnType<typeof OptionGroup>;
export default OptionGroup;
