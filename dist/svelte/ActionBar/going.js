/** At this distance from its start, in px, a page is at its start. */
const START = 8;
/** What a finger that rests moves without meaning it, in px. */
const REST = 12;
/**
 * Tells which way a page, or a box, goes as it is scrolled: down or not. Its bounce past the ends in an iPhone is no way, and neither is a
 * page that stands still under a `Dialog`.
 */
export function hearWay(scrolls, tell) {
    const at = () => {
        const { scrollHeight, clientHeight } = scrolls ?? document.documentElement;
        return Math.max(0, Math.min(scrolls ? scrolls.scrollTop : window.scrollY, scrollHeight - (scrolls ? clientHeight : window.innerHeight)));
    };
    let from = at();
    let down = false;
    const heard = () => {
        if (!scrolls && getComputedStyle(document.body).position === 'fixed')
            return;
        const y = at();
        const now = y > from;
        if (y < START)
            down = false;
        else if (now === down || Math.abs(y - from) > REST)
            down = now;
        else
            return;
        from = y;
        tell(down);
    };
    const target = scrolls ?? window;
    target.addEventListener('scroll', heard, { passive: true });
    return () => target.removeEventListener('scroll', heard);
}
