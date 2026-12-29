import { untrack } from 'svelte';
import { onFree } from './leave';
/**
 * What is wrong with a row, for its `t-line-error`: it shows at once or, while somebody is pressing, on the release, since a row that
 * grows moves the ones under it. Its text stays until its line has closed. Called while the component is created.
 */
export function lineError(given) {
    let line;
    let shown = $state(untrack(given));
    /** The error that is leaving. */
    let last = $state();
    /** The line that was opening or closing when a press started stays where it was until the release. */
    let still = [];
    let turn;
    $effect.pre(() => {
        const mine = (turn = onFree({
            hold() {
                still = line?.getAnimations?.({ subtree: true }).filter((one) => one.playState === 'running') ?? [];
                for (const one of still) {
                    one.pause();
                    // It stops here and not in the next frame
                    one.currentTime = one.currentTime;
                }
            },
            free() {
                // One that the product replaced meanwhile is over, and playing it would start it again
                for (const one of still)
                    if (one.playState === 'paused')
                        one.play();
                still = [];
            }
        }));
        return mine.stop;
    });
    $effect.pre(() => {
        const error = given();
        turn?.run(() => {
            shown = error;
            if (shown)
                last = shown;
        });
    });
    return {
        /** The error of now. */
        get shown() {
            return shown;
        },
        /** What its line says: the error of now, or the one that is leaving. */
        get says() {
            return shown || last;
        },
        /** Follows its line (`t-line-error`). */
        attach(node) {
            line = node;
            const closed = (event) => {
                if (event.propertyName === 'visibility' && !shown)
                    last = undefined;
            };
            node.addEventListener('transitionend', closed);
            return () => {
                node.removeEventListener('transitionend', closed);
                line = undefined;
            };
        }
    };
}
