import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What the row is for a screen reader, like "Destacados". */
    label: string;
    /** From 2 to 6 featured photo cards (`t-card--feature`). */
    children: Snippet;
    /** A row that slides one card at a time, each as wide as the row (`t-cardrow--full`); `PageDots` goes right after it. */
    full?: boolean;
}
declare const CardRow: import("svelte").Component<Props, {}, "">;
type CardRow = ReturnType<typeof CardRow>;
export default CardRow;
