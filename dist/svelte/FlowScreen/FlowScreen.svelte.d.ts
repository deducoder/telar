import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /**
     * The line where the title starts, from the top of the screen: `high` is 112, `mid` 176 and `short` 240.
     * It belongs to the screen, not to its variants: take the lowest one where the tallest variant still ends
     * at least 80 above the main action.
     */
    line?: 'high' | 'mid' | 'short';
    /** The title of the screen, written by the product: it starts on the line, in the letter of titles. Without it the screen draws no head. */
    title?: string;
    /** A short sentence of the product, 8 under the title and in gray; only with `title`. */
    subtitle?: string;
    /** Top left: go back. */
    back?: Snippet;
    /** Top right: help. */
    help?: Snippet;
    /** The content, anchored to the top and 20 under the head: the notice and the fields, or a state head (`t-statehead`) with its own title. */
    children: Snippet;
    /** The one main action, primary and full width; with two answers, the decision pair (`t-decide`) with both. */
    action: Snippet;
    /** A text action under the main one, like sign out. Its place is reserved when there is none. */
    textAction?: Snippet;
    /** The minimum foot. */
    foot?: Snippet;
}
declare const FlowScreen: import("svelte").Component<Props, {}, "">;
type FlowScreen = ReturnType<typeof FlowScreen>;
export default FlowScreen;
