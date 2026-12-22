/** Carries the tokens of `from` to `<html>`. */
export declare function carryTokens(root: HTMLElement, from: Element): void;
/** Takes the carried tokens off `<html>`, and `others`, the properties a change set apart from them. */
export declare function dropTokens(root: HTMLElement, ...others: string[]): void;
