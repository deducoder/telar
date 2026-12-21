export { changeTheme } from './theme-change';
import '../shared/hold.js';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
interface Props extends Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> {
    /** The mode the person chose. Undefined leaves the mode to the nearest ancestor or the system. */
    choice?: 'light' | 'dark';
    /** Where the choice is kept on this device. */
    storageKey: string;
    children: Snippet;
}
declare const Theme: import("svelte").Component<Props, {}, "choice">;
type Theme = ReturnType<typeof Theme>;
export default Theme;
