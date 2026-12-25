/** What a person writes or picks in. */
const FIELD = 'input, select, textarea, [contenteditable]:not([contenteditable="false"])';
/**
 * With room only the content of a surface scrolls; in a low window (`styles/telar.css`) the surface scrolls whole. When the window goes from
 * one to the other, as a phone that turns or opens its keyboard, what scrolled is back at its start: this takes the person to what they were
 * reading, and the field they were in stays in sight. It goes on the content, as `{@attach keepPlace}`; `surface` is what scrolls in a low
 * window, its parent if it is not said.
 */
export function keepPlace(content, surface = content.parentElement) {
    const isWhole = () => getComputedStyle(content).overflowY === 'visible';
    let whole = isWhole();
    // The innermost piece of the content at the top of what is seen, and how much of it went by: with another width the text has other lines
    let read;
    let field;
    const scroller = () => (whole ? surface : content);
    const top = () => scroller().getBoundingClientRect().top + scroller().clientTop;
    function remember() {
        // Already in the other one, and not told yet: what scrolled is at its start and says nothing
        if (isWhole() !== whole)
            return;
        const line = top();
        read = undefined;
        if (content.getBoundingClientRect().top < line || (!whole && content.scrollTop > 0)) {
            let piece = content;
            for (let next = content; next; next = [...piece.children].find((one) => one.getBoundingClientRect().bottom > line && one.getBoundingClientRect().height > 0))
                piece = next;
            const box = piece.getBoundingClientRect();
            read = { piece, gone: Math.max(0, (line - box.top) / box.height) };
        }
        const now = document.activeElement;
        const isField = !!now && now !== content && surface.contains(now) && (content.contains(now) || now.matches(FIELD));
        const [box, seen] = [now?.getBoundingClientRect(), scroller().getBoundingClientRect()];
        field = isField && box.bottom > seen.top && box.top < seen.bottom ? now : undefined;
    }
    function cross() {
        if (isWhole() === whole)
            return;
        whole = !whole;
        if (read?.piece.isConnected) {
            const box = read.piece.getBoundingClientRect();
            scroller().scrollTop += box.top + box.height * read.gone - top();
        }
        if (field && document.activeElement === field)
            field.scrollIntoView({ block: 'nearest', behavior: 'instant' });
        remember();
    }
    content.addEventListener('scroll', remember, { passive: true });
    surface.addEventListener('scroll', remember, { passive: true });
    surface.addEventListener('focusin', remember);
    window.addEventListener('resize', cross);
    // What is open as the page loads can be here before its styles, and which one scrolls is read wrong: its box changes when they come
    const boxes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(cross);
    boxes?.observe(content);
    return () => {
        boxes?.disconnect();
        content.removeEventListener('scroll', remember);
        surface.removeEventListener('scroll', remember);
        surface.removeEventListener('focusin', remember);
        window.removeEventListener('resize', cross);
    };
}
