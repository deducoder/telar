import type { Snippet } from 'svelte';
interface Props {
    title: string;
    time?: string;
    /** One line with what the card holds; a longer one ends in an ellipsis. */
    summary: string;
    totalLabel: string;
    /** The help under the total's label. */
    totalHelp?: string;
    total: string;
    /** At the end of the head: a badge or the options button. */
    end?: Snippet;
    /** The buttons at the bottom. Without them the card shows `help`. */
    actions?: Snippet;
    help?: string;
    /** The card has the same height, 252, in a phone, a tablet and a desktop. */
    fixed?: boolean;
    /** Its detail is open: the card carries the accent outline. */
    current?: boolean;
    /** The whole card opens its detail; its buttons act without opening it. */
    onopen?: () => void;
}
declare const Card: import("svelte").Component<Props, {}, "">;
type Card = ReturnType<typeof Card>;
export default Card;
