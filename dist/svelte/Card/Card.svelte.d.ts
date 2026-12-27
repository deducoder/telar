import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What the card is about. With `href` it is the name of the link. */
    title?: string;
    /** One line under the title: a date, a place, what is missing. */
    detail?: string;
    /** The status of the card, plain (`<Badge plain …>`), before the detail in its line: the title keeps the whole width. */
    status?: Snippet;
    /** The options button, at the end of the head. */
    options?: Snippet;
    /** The content of the card, under its head. */
    children?: Snippet;
    /** The buttons at the bottom, loose: one takes the whole width, and two share it. */
    actions?: Snippet;
    /** The page of its detail: the whole card is one link there, except its options. It takes no `actions`, and its content no controls. */
    href?: string;
    /** One line at the bottom, for a card without actions. */
    help?: string;
    /** Its detail is open: a screen reader says it (`aria-current`). */
    current?: boolean;
    /** The whole card opens its detail; its buttons act without opening it. With `href` and `title` it is not called: the link does it. */
    onopen?: () => void;
}
declare const Card: import("svelte").Component<Props, {}, "">;
type Card = ReturnType<typeof Card>;
export default Card;
