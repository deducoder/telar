interface Props {
    value: string;
    /** The caption under the code, like "Your code". */
    label: string;
    qrLabel: string;
    copyLabel: string;
    compact?: boolean;
    /** A code that is downloaded or printed and has no short code to dictate: only the QR, and `label` says where it leads. */
    qrOnly?: boolean;
    /** Runs after the code is copied: the product shows its toast. */
    oncopy?: (value: string) => void;
    oncopyerror?: (value: string) => void;
    /** The compact code leads to the full screen. */
    onopen?: () => void;
}
declare const CodeDisplay: import("svelte").Component<Props, {}, "">;
type CodeDisplay = ReturnType<typeof CodeDisplay>;
export default CodeDisplay;
