import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    /** What a screen reader calls the box, and its button when it only has an icon. It is not drawn. */
    label: string;
    open?: boolean;
    /** The classes of the button that opens it. With `t-dl-row` or `t-row` the whole row is the button. */
    triggerClass?: string;
    /** The side it takes; the other one when it does not fit there. */
    side?: 'bottom' | 'top';
    /** Where it lines up with its button. */
    align?: 'start' | 'center' | 'end';
    /** It stays open, next to its button, while the page scrolls. Without it, a scroll closes it. */
    keepOnScroll?: boolean;
    /** Before Escape, a press out of it or a scroll closes it, with which of them it was; `false` keeps it open. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'outside' | 'scroll') => boolean | void;
    /** What is seen in the button: a text or an icon. */
    trigger: Snippet;
    /** Over the content, always in sight. */
    header?: Snippet;
    /** What scrolls when it does not fit in the window. */
    children: Snippet;
    /** Under the content, always in sight. */
    footer?: Snippet;
}
declare const Popover: import("svelte").Component<Props, {}, "open">;
type Popover = ReturnType<typeof Popover>;
export default Popover;
