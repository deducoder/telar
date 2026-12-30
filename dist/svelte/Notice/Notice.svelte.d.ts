import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Props {
    /** `info`, `success`, `warning` or `danger`: its tone and its icon. success, warning and danger carry the symbol of the badge of done, attention and failed. */
    tone: 'info' | 'success' | 'warning' | 'danger';
    /** What happened, in its title line. */
    title?: string;
    /** What to do, under the title. Or its children, for text with emphasis. */
    text?: string;
    children?: Snippet;
    /** An action that goes to another page: the notice is a link. */
    href?: string;
    /** Where the link opens. With `_blank` the other page gets no hold of this one, nor its address. */
    target?: HTMLAnchorAttributes['target'];
    /** An action that does something in the page, like asking for a permission: the notice is a button. With `href` the notice stays a link, and this is told that it was used before it goes its way. */
    onactivate?: () => void;
    /** The action of the button is waiting: a touch does nothing from the first instant and, past 300 ms, the notice shows it. It keeps its color and the focus. */
    busy?: boolean;
    /** What it waits for ("Activando…"), in the place of its text while it waits; without it the text stays and only the symbol turns. The notice keeps room for it from the start: it goes always, not only while busy. */
    busyLabel?: string;
    /** The action of the button cannot be used now. It wins over `busy`. */
    disabled?: boolean;
}
declare const Notice: import("svelte").Component<Props, {}, "">;
type Notice = ReturnType<typeof Notice>;
export default Notice;
