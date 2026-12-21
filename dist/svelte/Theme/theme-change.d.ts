/**
 * Changes the mode of a product inside a view transition: call it from where the product changes it, as
 * `changeTheme(() => { choice = 'dark'; flushSync(); })`. `apply` changes the mode and, when it returns, the page is already drawn in the
 * new one (a Svelte product calls `flushSync` inside it), because the transition takes the new page from there. The old page was taken
 * before `apply` runs. It resolves when the change ends. Without view transitions it only calls `apply`, and the mode changes at once.
 */
export declare function changeTheme(apply: () => void | Promise<void>): Promise<void>;
