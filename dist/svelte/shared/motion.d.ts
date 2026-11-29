/** The motion tokens of the page, read where they apply, so the values live only in tokens.json. */
export declare function token(node: Element, name: string): string;
/** `400ms` or `0.4s` as milliseconds. */
export declare function milliseconds(value: string): number;
/** The easing function of a `cubic-bezier(x1, y1, x2, y2)` token. Anything else is linear. */
export declare function easing(value: string): (t: number) => number;
