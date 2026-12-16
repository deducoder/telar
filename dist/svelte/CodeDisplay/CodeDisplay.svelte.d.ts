import '../shared/hold.js';
interface Props {
    value: string;
    /** What the QR carries when it is not the code shown, like the code with the business it belongs to. Without it, the QR carries `value`. */
    qrValue?: string;
    /** The caption under the code, like "Your code". */
    label: string;
    qrLabel: string;
    /** The error correction the product prints its QR at, so the QR on screen is the same one printed. `H` reads even scratched or folded. */
    qrCorrection?: 'L' | 'M' | 'Q' | 'H';
    copyLabel: string;
    compact?: boolean;
    /** A code that is downloaded or printed and has no short code to dictate: only the QR, and `label` says where it leads. */
    qrOnly?: boolean;
    /** A title makes it a reward card: one box with the title, the progress line, the stamps, the QR and the code. */
    title?: string;
    /** The progress line under the title, like "4 of 10 · 6 to go". */
    progress?: string;
    /** The card is on hold: the progress line says so in the text color. */
    paused?: boolean;
    /** `total` includes the last stamp, which is the gift. `label` is what screen readers hear for the whole group. */
    stamps?: {
        total: number;
        earned: number;
        label: string;
    };
    /** On a reward card, the logo of the business over the title in a circle it fills. `alt` names the business for a screen reader. */
    logo?: {
        src: string;
        alt: string;
    };
    /** Runs after the code is copied: the product shows its toast. */
    oncopy?: (value: string) => void;
    oncopyerror?: (value: string) => void;
    /** The compact code leads to the full screen. */
    onopen?: () => void;
}
declare const CodeDisplay: import("svelte").Component<Props, {}, "">;
type CodeDisplay = ReturnType<typeof CodeDisplay>;
export default CodeDisplay;
