import '../shared/hold.js';
interface Props {
    /** The text or the link that a camera reads. Empty, or longer than a QR holds, draws nothing. */
    value: string;
    /** What a screen reader hears: where the QR leads or what it is for. */
    label: string;
    /** How much of the QR may be scratched or covered and still be read, from `L` to `H`. The more it takes, the smaller its squares. */
    correction?: 'L' | 'M' | 'Q' | 'H';
    /** 200 on the outside, or 160 with `small`. */
    size?: 'normal' | 'small';
}
declare const QrCode: import("svelte").Component<Props, {}, "">;
type QrCode = ReturnType<typeof QrCode>;
export default QrCode;
