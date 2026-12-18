import type { Snippet } from 'svelte';
import '../shared/hold.js';
interface Props {
    /** `info`, `ok`, `warning` or `error`: its tone and its icon. ok, warning and error carry the symbol of the badge of that state. */
    tone: 'info' | 'ok' | 'warning' | 'error';
    /** What happened, in its title line. */
    title?: string;
    /** What to do, under the title. Or its children, for text with emphasis. */
    text?: string;
    children?: Snippet;
    /** An action that goes to another page: the notice is a link. */
    href?: string;
    /** An action that does something in the page, like asking for a permission: the notice is a button. */
    onactivate?: () => void;
    /** While the action of the button waits: it is seen at half with the wait cursor and a touch does nothing, but it keeps the focus (`aria-disabled`, not `disabled`). */
    busy?: boolean;
    /** The action of the button cannot be used now. */
    disabled?: boolean;
}
declare const Notice: import("svelte").Component<Props, {}, "">;
type Notice = ReturnType<typeof Notice>;
export default Notice;
