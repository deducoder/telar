import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What a row or a card that was removed was: a row (`t-row`), a card of a grid (`t-card--sell`) or a line of an order that is adjusted (`t-li--edit` in `t-li-cards`). */
    shape?: 'row' | 'card' | 'line';
    /** It comes from a line slid away (`SwipeRemove`), which already turned into a dashed line with no fill where it was: it does not lose a fill nor sink. */
    swiped?: boolean;
    /** The button that brings it back, as the product says it: «Deshacer». */
    undoLabel: string;
    /** What a screen reader hears of the button, with what was removed: «Deshacer quitar Elemento dos». */
    undoName: string;
    /** What a screen reader hears when the place appears: «Quitado». */
    removedLabel: string;
    /** Brings back what was removed: the product puts it again where this place is. */
    onundo?: () => void;
    /** Its time is over: the product takes the place away, as when another item is removed or the person leaves the screen. */
    onclose?: () => void;
    /** What was removed, as it was inside its row or its card: it is drawn dimmed and nobody reaches it. */
    children: Snippet;
}
declare const RemovedPlace: import("svelte").Component<Props, {}, "">;
type RemovedPlace = ReturnType<typeof RemovedPlace>;
export default RemovedPlace;
