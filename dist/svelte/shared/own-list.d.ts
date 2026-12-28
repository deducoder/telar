/** Whether the list of a `select` is open. A browser that does not know `:open` draws none in the page. */
export declare function listIsOpen(select: Element): boolean;
/** Whether something is in the list that a `select` draws in the page. What scrolls there is no element: the browser moves it on its own, over any layer. */
export declare function inOwnList(target: EventTarget | null): boolean;
/**
 * Takes away the background without color that the browser puts behind the open list of a `select`, as big as the window: Safari on an iPhone cuts
 * the page under its toolbar where it ends. It goes here and not in `telar.css` because Lightning CSS, which minifies the CSS of a product with
 * Vite, stops at this selector.
 */
export declare function keepPageInSight(select: Element): void;
