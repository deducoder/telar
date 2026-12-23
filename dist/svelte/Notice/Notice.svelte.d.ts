import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes } from 'svelte/elements';
import '../shared/hold.js';
interface Props {
    /** `info`, `success`, `warning` or `danger`: its tone and its icon. success, warning and danger carry the symbol of the badge of done, attention and failed. `ok` and `error` are the old names of success and danger, until v0.16.0. */
    tone: 'info' | 'success' | 'warning' | 'danger' | 'ok' | 'error';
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
    /** While the action of the button waits: it is seen at half with the wait cursor and a touch does nothing, but it keeps the focus (`aria-disabled`, not `disabled`). */
    busy?: boolean;
    /** The action of the button cannot be used now. */
    disabled?: boolean;
}
declare const Notice: import("svelte").Component<Props, {}, "">;
type Notice = ReturnType<typeof Notice>;
export default Notice;
