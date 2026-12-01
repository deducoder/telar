import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    title: string;
    count?: number | string;
    /** What is chosen, in words ("Todos"), shown after the title instead of a count. */
    summary?: string;
    /** Give it an id to remember its state while the person stays on the screen. */
    id?: string;
    open?: boolean;
    children: Snippet;
}
declare const Disclosure: import("svelte").Component<Props, {}, "open">;
type Disclosure = ReturnType<typeof Disclosure>;
export default Disclosure;
