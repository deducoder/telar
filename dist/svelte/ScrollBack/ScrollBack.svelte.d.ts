import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** The element whose leaving the screen brings the button: the back of the page or its big title. */
    target?: HTMLElement;
    backLabel: string;
    /** The short title of a long list with filters or search. With it the float is a header; without it, only the button. */
    title?: string;
    /** Actions at the end of the floating header. */
    end?: Snippet;
    onback?: () => void;
}
declare const ScrollBack: import("svelte").Component<Props, {}, "">;
type ScrollBack = ReturnType<typeof ScrollBack>;
export default ScrollBack;
