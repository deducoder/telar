import '../shared/hold.js';
interface Props {
    /** The text or the link that a camera reads. */
    value: string;
    /** What a screen reader hears: where the QR leads or what it is for. */
    label: string;
}
declare const QrCode: import("svelte").Component<Props, {}, "">;
type QrCode = ReturnType<typeof QrCode>;
export default QrCode;
