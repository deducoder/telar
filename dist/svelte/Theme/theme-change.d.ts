/**
 * Changes the mode of a product inside a view transition: call it from where the product changes it, as
 * `changeTheme(() => { choice = 'dark'; flushSync(); })`. `apply` changes the mode and, when it returns, the page is already drawn in the
 * new one (a Svelte product calls `flushSync` inside it), because the transition takes the new page from there. The old page was taken
 * before `apply` runs. `button` is the one that changes the mode: its icon shrinks and fades as it leaves, and the new one grows in its place,
 * like the icons of the pill of a tab; without it only the page fades. It resolves when the change ends. Without view transitions, or when the person asked for less motion, it only calls `apply`, and the mode changes at once.
 */
export declare function changeTheme(apply: () => void | Promise<void>, button?: Element | null): Promise<void>;
