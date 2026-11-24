import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    size?: 'half' | 'full';
    title: string;
    subtitle?: string;
    closeLabel: string;
    /** The name of the back arrow of a section. */
    backLabel?: string;
    section?: boolean;
    dirty?: boolean;
    /** The action is saving: the sheet does not close until it ends. */
    busy?: boolean;
    discardTitle?: string;
    discardMessage?: string;
    discardLabel?: string;
    keepLabel?: string;
    onclose?: () => void;
    /** The verb that ends the sheet ("Guardar", "Crear"): it is the name of the check in the head. With it, the body and the check are one form: Enter in a single-line field submits it. When `onsubmit` is set, the sheet cancels the native submit and calls it. */
    doneLabel?: string;
    /** Called by the check, and by Enter in a single-line field. */
    onsubmit?: (event: SubmitEvent) => void;
    /** Where the form goes without script, and how. */
    formaction?: string;
    formmethod?: string;
    /** @internal Only for SidePanel, which keeps its phone sheet as it was: not public API, it will go with the SidePanel alignment. */
    internalHeadEnd?: Snippet;
    /** @internal Only for SidePanel: an action fixed at the bottom, which the sheet rule forbids. Not public API. */
    internalFooter?: Snippet;
    children: Snippet;
}
declare const Sheet: import("svelte").Component<Props, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
