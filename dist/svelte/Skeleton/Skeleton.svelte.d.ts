import '../shared/hold.js';
import type { HTMLAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLAttributes<HTMLSpanElement>, 'class' | 'children' | 'aria-hidden'> {
    /** The form of what will arrive: a rectangle unless another is asked for. A `line` is one of text, 12 high. */
    shape?: 'rectangle' | 'line' | 'pill' | 'circle';
    /** The corners of a `rectangle`, named as their radius token: those of a card without it. With another shape it does nothing. */
    radius?: 'card' | 'photo' | 'inner' | 'block';
    /** How wide it is: a number is px, a string is any CSS size. Without it, as wide as its place. */
    width?: number | string;
    /** How high it is, as `width`. A shape needs it, or a `style` that gives it one (`aspect-ratio`). A line has its own, and a circle takes one of the two. */
    height?: number | string;
}
declare const Skeleton: import("svelte").Component<Props, {}, "">;
type Skeleton = ReturnType<typeof Skeleton>;
export default Skeleton;
