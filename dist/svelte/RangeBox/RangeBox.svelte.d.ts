import type { Snippet } from 'svelte';
import '../shared/hold.js';
interface Props {
    /** The ids of what the range says under its boxes. */
    describedby?: string;
    /** The period is wrong, so both boxes are. */
    wrong?: boolean;
    /** It is the second box: what it opens ends where it ends. */
    last?: boolean;
    /** What is wrong with this box alone; `true` only draws its border. */
    ontell: (error: string | boolean | undefined) => void;
    /** The focus came to the box from another place. */
    onenter?: () => void;
    /** The person left the box, or said with Enter that it is ready. */
    onleft: () => void;
    /** The piece of its datum. */
    children: Snippet;
}
declare const RangeBox: import("svelte").Component<Props, {}, "">;
type RangeBox = ReturnType<typeof RangeBox>;
export default RangeBox;
