// What each content has under it because of the bars open over it, and what it had before the first one
const given = new WeakMap();
/**
 * Leaves room for the bar at the end of `content`, over the one it has, so its last row stops above the bar, and takes it back with what it
 * returns. What the keyboard reaches in it stops above the bar too.
 */
export function makeRoom(content) {
    const { style } = content;
    const room = given.get(content) ?? { bars: 0, padding: style.paddingBottom, scroll: style.scrollPaddingBottom };
    given.set(content, room);
    if (!room.bars++) {
        style.paddingBottom = `calc(${getComputedStyle(content).paddingBottom} + var(--t-chosen-room))`;
        style.scrollPaddingBottom = 'calc(var(--t-chosen-room) + 32px)';
    }
    return () => {
        if (--room.bars)
            return;
        given.delete(content);
        style.paddingBottom = room.padding;
        style.scrollPaddingBottom = room.scroll;
    };
}
/** The content of the page the bar is in: the one that has the colors of Telar, which the room under it keeps. */
export function pageOf(bar) {
    let page;
    for (let over = bar.closest('.telar'); over; over = over.parentElement?.closest('.telar') ?? null)
        page = over;
    return page ?? document.body;
}
