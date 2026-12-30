import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLButtonAttributes, 'class' | 'disabled' | 'children' | 'aria-label'>, Pick<HTMLAnchorAttributes, 'target' | 'rel' | 'download'> {
    /** What the button does: the name a screen reader hears and the text that appears next to it. */
    label: string;
    /** `tonal` is the plain one, `text` the one with nothing behind it and `float` the one that goes over the content. */
    variant?: 'primary' | 'tonal' | 'secondary' | 'text' | 'float';
    /** It removes something: in the color of danger. */
    danger?: boolean;
    /** 48 instead of 44, as a field or a button with text beside it; 40 on a computer. */
    large?: boolean;
    /** 40 instead of 44, and 32 on a computer. It wins over `large`. */
    small?: boolean;
    /** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
    busy?: boolean;
    /** It cannot be used: it does not answer, also when it has `href`, and the keyboard goes past it. */
    disabled?: boolean;
    /** Leads to another page: a link (`<a>`), which works without JavaScript. */
    href?: string;
    /** The icon. */
    children: Snippet;
}
declare const IconButton: import("svelte").Component<Props, {}, "">;
type IconButton = ReturnType<typeof IconButton>;
export default IconButton;
