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
    /** With an `action`, the body and the action are one form: Enter in a single-line field submits it. When set, the sheet cancels the native submit and calls it. */
    onsubmit?: (event: SubmitEvent) => void;
    /** Where the form goes without script, and how. */
    formaction?: string;
    formmethod?: string;
    headerEnd?: Snippet;
    action?: Snippet;
    children: Snippet;
}
declare const Sheet: import("svelte").Component<Props, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
