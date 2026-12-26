/**
 * With room only the content of a surface scrolls; in a low window (`styles/telar.css`) the surface scrolls whole. When the window goes from
 * one to the other, as a phone that turns or opens its keyboard, what scrolled is back at its start: this takes the person to what they were
 * reading, and the field they were in stays in sight. It goes on the content, as `{@attach keepPlace}`; `surface` is what scrolls in a low
 * window, its parent if it is not said.
 */
export declare function keepPlace(content: HTMLElement, surface?: HTMLElement): () => void;
