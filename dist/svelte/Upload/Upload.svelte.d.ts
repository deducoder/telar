import '../shared/hold.js';
interface Props {
    /** The url of the chosen image. */
    image?: string;
    /** 0 to 100 while the product uploads; undefined when it does not. */
    progress?: number;
    /** What went wrong with the upload, said by the product. */
    error?: string;
    /** A profile photo: centered, with its menu under it, instead of on the left as in a form. */
    centered?: boolean;
    /** The profile photo: a circle with the same states as the square box. It is centered too. */
    round?: boolean;
    /** The main photo of something that sells, as a product: a square of 160, 1:1 as its cards show it, centered with its help under it. */
    large?: boolean;
    /** The text of the retry action of a failed upload; without it the box says Choose another. */
    retryLabel?: string;
    /** Help of the empty box: the types and size the product accepts. A round upload draws none without it. */
    hint?: string;
    /** What the product accepts, as the `accept` of a file input. */
    accept: string;
    maxBytes?: number;
    emptyLabel: string;
    /** What a screen reader says of the empty box, like "Agregar logotipo", when the box shows only `emptyLabel` and the sheet or the field says what is added. */
    emptyAriaLabel?: string;
    editLabel: string;
    editAriaLabel: string;
    chooseAnotherLabel: string;
    /** Used only with `onremove`: without it the menu offers only choosing another. */
    removeLabel: string;
    progressLabel: string;
    /** Said when the chosen file is not of an accepted type or is too big. */
    rejectedText: string;
    /** The name the photo is sent with in its form, also without JavaScript. With it the box is the label of its file field and,
     * with a photo, a tap chooses another instead of opening the menu. */
    name?: string;
    /** The label of its field in a form, above the box; it names the file field too. */
    label?: string;
    /** In a form, the photo cannot be changed for now. */
    disabled?: boolean;
    /** In a form, why it cannot be changed: it takes the place of the help. */
    disabledReason?: string;
    /** With a photo, the page of the product where it is changed, as when it asks before replacing it: the box is a link to it,
     * also without JavaScript, instead of opening a menu. An empty box still opens the file picker. */
    href?: string;
    /** For a round photo: once an image is chosen, a sheet opens on a phone and a dialog from 600, where the person frames it inside the circle, and `onselect` gets
     * what was inside as a square file when they confirm; closing it keeps what there was. These are its texts. Without
     * JavaScript the photo is sent whole. It does nothing in a box that is not round. */
    crop?: {
        title: string;
        doneLabel: string;
        closeLabel: string;
        frameLabel: string;
        zoomInLabel: string;
        zoomOutLabel: string;
    };
    onselect?: (file: File) => void;
    onremove?: () => void;
}
declare const Upload: import("svelte").Component<Props, {}, "">;
type Upload = ReturnType<typeof Upload>;
export default Upload;
