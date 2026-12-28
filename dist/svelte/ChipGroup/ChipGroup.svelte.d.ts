import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Props {
    /** What a screen reader calls the group: «Filtrar» or «Etiquetas». */
    label: string;
    /** In one line that slides sideways, instead of going down to another when they do not fit. */
    scroll?: boolean;
    /** The chips. */
    children: Snippet;
}
declare const ChipGroup: import("svelte").Component<Props, {}, "">;
type ChipGroup = ReturnType<typeof ChipGroup>;
export default ChipGroup;
