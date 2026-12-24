import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    title: string;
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
    /** The logo of the business, over the title in a circle it fills. `alt` names the business for a screen reader. */
    logo?: {
        src: string;
        alt: string;
    };
    /** What goes under the stamps, inside the same box. */
    children?: Snippet;
}
declare const StampCard: import("svelte").Component<Props, {}, "">;
type StampCard = ReturnType<typeof StampCard>;
export default StampCard;
