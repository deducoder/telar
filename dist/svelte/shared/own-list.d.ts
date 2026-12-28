/** Whether the list of a `select` is open. A browser that does not know `:open` draws none in the page. */
export declare function listIsOpen(select: Element): boolean;
/** Whether something is in the list that a `select` draws in the page. What scrolls there is no element: the browser moves it on its own, over any layer. */
export declare function inOwnList(target: EventTarget | null): boolean;
