// A bar fixed to the bottom of the screen ends the room below a piece just as the screen does: a menu that opens under the piece
// measures the room it has down to the first of them under it, or to the bottom of the screen.
const BARS = '.t-tabbar,.t-sumbar-wrap,.t-fab-wrap';
export function floor(from) {
    let line = window.innerHeight;
    for (const bar of document.querySelectorAll(BARS)) {
        if (getComputedStyle(bar).position !== 'fixed')
            continue;
        const top = bar.getBoundingClientRect().top;
        if (top >= from && top < line)
            line = top;
    }
    return line;
}
// A menu opens over its piece only when it does not fit under it and there is more room above than below
export function opensUp(piece, height, gap) {
    const below = floor(piece.bottom) - piece.bottom - gap;
    return height > below && piece.top - gap > below;
}
