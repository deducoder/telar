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
}
interface Props {
    options: Option[];
    value: string;
    label: string;
    kind?: 'segmented' | 'swatches' | 'tiles';
    onchange?: (value: string) => void;
    /** Sends the value in a form, also without script. Every kind draws real radios named by it, so the option is chosen and sent
     * with no script; without a name, swatches, tiles and the segmented control are buttons. */
    name?: string;
}
declare const OptionGroup: import("svelte").Component<Props, {}, "value">;
type OptionGroup = ReturnType<typeof OptionGroup>;
export default OptionGroup;
