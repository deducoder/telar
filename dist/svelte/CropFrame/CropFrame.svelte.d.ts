import '../shared/hold.js';
interface Props {
    /** The image the person chose. */
    file: File;
    /** What a screen reader says of the frame, like "Move the photo". */
    label: string;
    zoomInLabel: string;
    zoomOutLabel: string;
    /** True once the image is drawn and can be framed: before that there is nothing to confirm. */
    ready?: boolean;
    /** The browser cannot draw this file as an image: there is nothing to frame. */
    onerror?: () => void;
}
declare const CropFrame: import("svelte").Component<Props, {
    crop: (maxBytes?: number) => Promise<File>;
}, "ready">;
type CropFrame = ReturnType<typeof CropFrame>;
export default CropFrame;
