import type { CropTexts } from '../CropLayer/CropLayer.svelte';
/** A file of the list: one that a person chose, or one that the product already has. */
export interface FileItem {
    name: string;
    /** How many bytes it weighs. */
    size?: number;
    /** The address of its picture. Telar gives one to a picture that a person chooses, and it lasts while the piece draws it. */
    image?: string;
    /** From 0 to 100 while the product uploads it. */
    progress?: number;
    /** What went wrong with it, in a few words («No se subió.»), until the product tries again. */
    error?: string;
    /** What a person chose. One that comes from the server has none, and does not travel with its form. */
    file?: File;
}
/** What the piece says. Each one has its words; the product changes the ones it wants. */
export interface FileTexts {
    choose: string;
    chooseMany: string;
    /** In a square, where only one word fits. */
    add: string;
    /** What a photo opens when it is touched, for a screen reader. */
    change: string;
    /** What takes the place of a photo, in its menu and where it failed. */
    anotherPhoto: string;
    /** The same for a document, in the menu of `compact`. */
    anotherFile: string;
    takeOff: string;
    /** The name of the list, for a screen reader. */
    chosen: string;
    /** The type of a picture, before what it weighs. */
    picture: string;
    remove: (name: string) => string;
    cancel: (name: string) => string;
    /** The name of its bar, for a screen reader. */
    uploading: (name: string) => string;
    retry: string;
    /** The name of what tries again, for a screen reader. */
    retryFile: (name: string) => string;
    /** Which files did not go in. What is accepted goes after it: it is the `hint`. */
    rejected: (names: string[]) => string;
    /** How many of the ones just chosen did not fit, and how many can there be. */
    over: (left: number, max: number) => string;
    /** The title of the layer that frames a photo, and what each of its controls says. */
    crop: CropTexts;
}
import '../shared/hold.js';
interface Props {
    /** What was chosen. With `bind:files` Telar adds and removes; without it, each new list of the product rules. It can start as `undefined`. */
    files?: FileItem[];
    /** The name of the field. */
    label: string;
    /** What it accepts, before anything is chosen: types and weight. */
    hint?: string;
    /** What is wrong, in the words of the product. */
    error?: string;
    /** The types it accepts, as the `accept` of a file input. A photo is any image, without it. */
    accept?: string;
    /** The most that each file weighs, in bytes. */
    maxBytes?: number;
    /** Several files, not one. */
    multiple?: boolean;
    /** With `multiple`, how many there can be: when they are all there, it offers no more. */
    max?: number;
    /** A dashed zone to drop files on instead of the button, when they are the main thing of the page. With `grid` it is one more square after the first one. They can be dropped on the button too. */
    dropzone?: boolean;
    /** What was chosen goes in a grid and not in rows: pictures are told apart by looking at them. */
    grid?: boolean;
    /** One photo, which is seen large: touching it chooses another or takes it off. */
    photo?: boolean;
    /** The shape of the photo: the one it has where it is seen afterwards. */
    shape?: 'square' | 'round';
    /** With `photo`, a square of 160 and not of 120: the main photo of something. */
    large?: boolean;
    /** The whole piece is one button of 44, for a row, a bar or a chat, with one file. What happened is told by the product beside it: see `onreject`. */
    compact?: boolean;
    /** With `photo` or `compact`, the symbol it has with nothing chosen, as the path of an icon of 960 (as in `Menu`). Without it, a camera for a photo and an arrow for a document. */
    icon?: string;
    /** With a round `photo`, the person frames it in its circle before the product receives it: in a sheet on a phone and in a dialog from 600. */
    crop?: boolean;
    /** The name the files travel with in their form, without JavaScript too. */
    name?: string;
    /** Nothing can be chosen, tried again or taken off. */
    disabled?: boolean;
    /** Why it is off, in place of the hint. */
    disabledReason?: string;
    texts?: Partial<FileTexts>;
    /** The files that came in: the product uploads them. */
    onselect?: (items: FileItem[]) => void;
    /** What was chosen and did not go in, already in words: with `compact` there is no room to read it. */
    onreject?: (message: string) => void;
    /** The one that was removed, or canceled while it went up. */
    onremove?: (item: FileItem) => void;
    /** The one that failed and has to go up again. Without it, it is only removed. */
    onretry?: (item: FileItem) => void;
}
declare const FileUpload: import("svelte").Component<Props, {}, "files">;
type FileUpload = ReturnType<typeof FileUpload>;
export default FileUpload;
