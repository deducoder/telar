/** What the layer says, in the words of the product. */
export interface CropTexts {
    title: string;
    doneLabel: string;
    closeLabel: string;
    frameLabel: string;
    zoomInLabel: string;
    zoomOutLabel: string;
}
import '../shared/hold.js';
interface Props {
    /** The image the person chose. */
    file: File;
    texts: CropTexts;
    /** The most the framed file weighs. */
    maxBytes?: number;
    /** The person confirmed: what was inside the circle, as a square file. */
    onframe: (file: File) => void;
    /** It cannot be framed: the browser does not draw it, or it weighs more than `maxBytes` even at its smallest. */
    onunfit: () => void;
    /** It closed, however it did, after either of the two. */
    onclose: () => void;
}
declare const CropLayer: import("svelte").Component<Props, {}, "">;
type CropLayer = ReturnType<typeof CropLayer>;
export default CropLayer;
