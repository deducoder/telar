// A finger is heard twice: the browser tells its press and its release again as those of a mouse, and it is then when the field loses the focus
const PRESS = ['pointerdown', 'mousedown'];
// Safari says no release after something is dragged, only that the drag ended
const RELEASE = ['pointerup', 'pointercancel', 'mouseup', 'dragend'];
/**
 * Says that a field was left once nobody is pressing: what is said under a field moves what is below it, and a button that moves while
 * it is pressed loses its click. It is not said when the person comes back to the field meanwhile.
 */
export function onLeft(field, tell) {
    let pressed = false;
    let owed = false;
    let wait;
    const press = () => (pressed = true);
    const forget = () => {
        owed = false;
        clearTimeout(wait);
    };
    const release = () => {
        pressed = false;
        clearTimeout(wait);
        // The click comes right after the release: it reaches its button first
        if (owed)
            wait = setTimeout(() => (forget(), tell()));
    };
    // If the release was not heard at all, the next key or a pointer that moves with nothing pressed says it
    const move = (event) => {
        if (pressed && event.buttons === 0)
            release();
    };
    addEventListener('keydown', release, true);
    addEventListener('pointermove', move, true);
    for (const type of PRESS)
        addEventListener(type, press, true);
    for (const type of RELEASE)
        addEventListener(type, release, true);
    field.addEventListener('focus', forget);
    return {
        /** The field lost the focus. */
        left() {
            if (pressed)
                owed = true;
            else
                tell();
        },
        /** What was going to be said is no longer so, as when the product empties the field. */
        forget,
        stop() {
            forget();
            removeEventListener('keydown', release, true);
            removeEventListener('pointermove', move, true);
            for (const type of PRESS)
                removeEventListener(type, press, true);
            for (const type of RELEASE)
                removeEventListener(type, release, true);
            field.removeEventListener('focus', forget);
        }
    };
}
