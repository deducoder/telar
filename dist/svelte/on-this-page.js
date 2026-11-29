/** How far under the top of the screen a section may start and still count as the one being read, in px. */
export const TOLERANCE = 2;
/**
 * The section that is on screen, from how far each one starts from the place a jump leaves it (its top minus its `scroll-margin-top`, in
 * order of the page). It is the last one that has already reached that place, the first one while none has, and the last one at the end of
 * the page (`atEnd`), because a short last section never reaches the top and would never be marked.
 */
export function visibleIndex(starts, atEnd) {
    if (atEnd)
        return starts.length - 1;
    let index = 0;
    for (let i = 0; i < starts.length; i++)
        if (starts[i] <= TOLERANCE)
            index = i;
    return index;
}
