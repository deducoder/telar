import '../shared/hold.js';
import type { MouseEventHandler } from 'svelte/elements';
interface Props {
    /** What the one primary of the screen does, as the product says it: «Ver selección». */
    label: string;
    /** Leads to its destination: a link (`<a>`), which works without JavaScript. */
    href?: string;
    /** The action of the screen, here. */
    onclick?: MouseEventHandler<HTMLElement>;
    /** The path of an icon before the label, from the iconography of the tokens. */
    icon?: string;
    /** Looks disabled, half and without shadow, and still responds: a closed place that still lets see what was chosen. */
    quiet?: boolean;
    /** It cannot be done: half, without shadow, and it does not respond, also when it has `href`. */
    disabled?: boolean;
    /** The action is waiting on the server: taps are ignored at once and, past 300 ms, the button shows it. */
    busy?: boolean;
    /** The verb in gerund («Enviando») the label becomes while busy; without it the label stays. It goes always, not only while busy: the button keeps room for it. */
    busyLabel?: string;
}
declare const BottomAction: import("svelte").Component<Props, {}, "">;
type BottomAction = ReturnType<typeof BottomAction>;
export default BottomAction;
