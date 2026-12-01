import '../shared/hold.js';
interface Props {
    value?: string;
    length?: number;
    label: string;
    /** The characters the product lets in, tested one at a time after uppercasing. */
    accept?: RegExp;
    inputmode?: 'text' | 'numeric' | 'decimal' | 'tel' | 'search' | 'email' | 'url' | 'none';
    error?: boolean;
    /** The id of the help text, which says what happened when there is an error. */
    describedby?: string;
    oncomplete?: (value: string) => void;
    /** Sends the value in a form without script, through a hidden input. */
    name?: string;
}
declare const CodeInput: import("svelte").Component<Props, {}, "value">;
type CodeInput = ReturnType<typeof CodeInput>;
export default CodeInput;
