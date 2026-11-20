/** The motion tokens of the page, read where they apply, so the values live only in tokens.json. */
export function token(node, name) {
    return getComputedStyle(node).getPropertyValue(name).trim();
}
/** `400ms` or `0.4s` as milliseconds. */
export function milliseconds(value) {
    const number = parseFloat(value);
    if (Number.isNaN(number))
        return 0;
    return value.endsWith('ms') ? number : number * 1000;
}
/** The easing function of a `cubic-bezier(x1, y1, x2, y2)` token. Anything else is linear. */
export function easing(value) {
    const match = value.match(/cubic-bezier\(([^)]+)\)/);
    const points = match?.[1].split(',').map(Number);
    if (!points || points.length !== 4 || points.some(Number.isNaN))
        return (t) => t;
    const [x1, y1, x2, y2] = points;
    const axis = (a, b, t) => 3 * a * (1 - t) ** 2 * t + 3 * b * (1 - t) * t ** 2 + t ** 3;
    return (x) => {
        if (x <= 0 || x >= 1)
            return x;
        let low = 0;
        let high = 1;
        for (let step = 0; step < 24; step++) {
            const middle = (low + high) / 2;
            if (axis(x1, x2, middle) < x)
                low = middle;
            else
                high = middle;
        }
        return axis(y1, y2, (low + high) / 2);
    };
}
