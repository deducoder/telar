import '../shared/hold.js';
interface Props {
    value?: string;
    length?: number;
    /** The name of the field, over the boxes. */
    label: string;
    help?: string;
    /** That it can be left empty, in the words of the product: `opcional`. */
    optional?: string;
    /** The characters the product lets in, tested one at a time after uppercasing. */
    accept?: RegExp;
    inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email' | 'url' | 'none';
    /** What is wrong, in the words of the product. With `true` only the boxes show it, and the text that `describedby` names says what happened. */
    error?: string | boolean;
    /** What it is doing while the product looks for the code. */
    checking?: string;
    /** What the product found with the code. It goes when the code changes. */
    success?: string;
    /** The id of a text of the product that is read after its name, besides its help. */
    describedby?: string;
    oncomplete?: (value: string) => void;
    /** Sends the code in its form: through a hidden input or, without script, as it was typed. */
    name?: string;
}
declare const CodeInput: import("svelte").Component<Props, {}, "value">;
type CodeInput = ReturnType<typeof CodeInput>;
export default CodeInput;
