import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What the row is for a screen reader, like "Destacados". */
    label: string;
    /** From 2 to 6 featured photo cards (`t-card--feature`), or small selling cards with `small`. */
    children: Snippet;
    /** A row that slides one card at a time, each as wide as the row (`t-cardrow--full`); `PageDots` goes right after it. */
    full?: boolean;
    /** A row of small selling cards of 144 (`t-cardrow--small`), as others of its section under the detail of something that sells: each with its photo or the image icon, its name and its price, no add button. */
    small?: boolean;
}
declare const CardRow: import("svelte").Component<Props, {}, "">;
type CardRow = ReturnType<typeof CardRow>;
export default CardRow;
