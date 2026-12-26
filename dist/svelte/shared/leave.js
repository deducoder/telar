// A finger is heard twice: the browser tells its press and its release again as those of a mouse, and it is then when the field loses the focus
const PRESS = ['pointerdown', 'mousedown'];
// Safari says no release after something is dragged, only that the drag ended
const RELEASE = ['pointerup', 'pointercancel', 'mouseup', 'dragend'];
/**
 * Waits for nobody to be pressing: what comes in or goes away moves what is below it, and a button that moves while it is pressed
 * loses its click. `hold` runs when a press starts, and `free` once it is over, before what waited.
 */
export function onFree({ hold, free } = {}) {
    let pressed = false;
    let held = false;
    let owed;
    let wait;
    const press = () => {
        if (hold && !held)
            hold();
        held = !!hold;
        pressed = true;
    };
    const forget = () => {
        owed = undefined;
        clearTimeout(wait);
    };
    const release = () => {
        pressed = false;
        clearTimeout(wait);
        // The click comes right after the release: it reaches its button first
        if (owed || held)
            wait = setTimeout(() => {
                const tell = owed;
                forget();
                if (held)
                    free?.();
                held = false;
                tell?.();
            });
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
    return {
        /** Runs it now or, while somebody is pressing, on the release. Only the last one waits. */
        run(tell) {
            if (pressed)
                owed = tell;
            else
                tell();
        },
        /** What was waiting is no longer so. */
        forget,
        stop() {
            forget();
            removeEventListener('keydown', release, true);
            removeEventListener('pointermove', move, true);
            for (const type of PRESS)
                removeEventListener(type, press, true);
            for (const type of RELEASE)
                removeEventListener(type, release, true);
        }
    };
}
/** Says that a field was left once nobody is pressing. It is not said when the person comes back to the field meanwhile. */
export function onLeft(field, tell) {
    const turn = onFree();
    field.addEventListener('focus', turn.forget);
    return {
        /** The field lost the focus. */
        left: () => turn.run(tell),
        /** What was going to be said is no longer so, as when the product empties the field. */
        forget: turn.forget,
        stop() {
            turn.stop();
            field.removeEventListener('focus', turn.forget);
        }
    };
}
