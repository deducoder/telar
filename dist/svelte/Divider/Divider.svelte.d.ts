import '../shared/hold.js';
import type { HTMLAttributes } from 'svelte/elements';
/** A line that separates two groups. It brings no margin: the space is of where it goes. */
interface Props extends Omit<HTMLAttributes<HTMLHRElement>, 'class' | 'children'> {
}
declare const Divider: import("svelte").Component<Props, {}, "">;
type Divider = ReturnType<typeof Divider>;
export default Divider;
