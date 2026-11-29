import '../shared/hold.js';
import type { Snippet } from 'svelte';
import { type Detector } from './scanner-detect';
interface Props {
    closeLabel: string;
    /** Where the close button goes without script: it is then a link. */
    closeHref?: string;
    torchLabel: string;
    /** The line over the viewfinder, like "Point at the QR code". */
    hint: string;
    /** The action that is always there, like "Type the code". */
    typeLabel: string;
    /** The dialog's accessible name. */
    label?: string;
    deniedTitle: string;
    deniedText: string;
    /** True while the product shows its result sheet: nothing is read and the camera dims. */
    paused?: boolean;
    /** Reads a frame. The default uses `BarcodeDetector` and falls back to a library without it. */
    detector?: Detector;
    onscan?: (value: string) => void;
    ontype?: () => void;
    onclose?: () => void;
    /** The product's result sheet and toast, drawn over the camera. */
    children?: Snippet;
    /** The product's choice for the menu of the close link when it is held: `menu` or `none`. Without it, telar.css decides. */
    closeHold?: 'menu' | 'none';
}
declare const Scanner: import("svelte").Component<Props, {}, "">;
type Scanner = ReturnType<typeof Scanner>;
export default Scanner;
