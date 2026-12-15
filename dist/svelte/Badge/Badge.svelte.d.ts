import '../shared/hold.js';
import { type Status } from '../shared/status';
interface Props {
    /** The text of the badge. In a compact one it is not shown: it is the name that a screen reader says. */
    label: string;
    /** One of the eight statuses: it brings its symbol, in outline, and its tone. */
    status?: Status;
    /** Without a status: `neutral` (by default), `accent` or `draft`. None of them carries an icon. */
    tone?: 'neutral' | 'accent' | 'draft';
    /** Only the symbol, in the tone of its status. For a set that repeats in a list; it needs a `status`. */
    compact?: boolean;
    /** Symbol and name in the tone of the status, with no fill, as tall as a detail line: for where the item is read (a detail view, a card, a row that opens nothing). */
    plain?: boolean;
    /** For a badge whose text changes while the person is on the page, so a screen reader says it: `status` for a state that changes by itself, `timer` for a count that runs. A compact one stays an image with its name. */
    role?: 'status' | 'timer';
}
declare const Badge: import("svelte").Component<Props, {}, "">;
type Badge = ReturnType<typeof Badge>;
export default Badge;
