import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What a screen reader hears of the action, which shows only its icon, with what it removes: «Quitar Elemento dos». */
    removeName: string;
    /** Removes it: the slide already confirms, so the product takes it out of its list and leaves no place. */
    onremove?: () => void;
    /** The card that slides: a line (`t-li`) of a list of cards (`t-li-cards`). */
    children: Snippet;
}
declare const SwipeRemove: import("svelte").Component<Props, {}, "">;
type SwipeRemove = ReturnType<typeof SwipeRemove>;
export default SwipeRemove;
