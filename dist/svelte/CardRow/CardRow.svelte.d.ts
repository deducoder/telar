import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What the row is for a screen reader, like "Destacados". */
    label: string;
    /** From 2 to 6 featured photo cards (`t-card--feature`). */
    children: Snippet;
}
declare const CardRow: import("svelte").Component<Props, {}, "">;
type CardRow = ReturnType<typeof CardRow>;
export default CardRow;
