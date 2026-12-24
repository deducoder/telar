import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    open?: boolean;
    size?: 'half' | 'full';
    title: string;
    subtitle?: string;
    closeLabel: string;
    /** The name of the back arrow of a section. */
    backLabel?: string;
    /** One more screen of the sheet that is open. A sheet written in the content of another is one by default. */
    section?: boolean;
    dirty?: boolean;
    /** The action is saving: the sheet does not close until it ends. */
    busy?: boolean;
    discardTitle?: string;
    discardMessage?: string;
    discardLabel?: string;
    keepLabel?: string;
    onclose?: () => void;
    /** The verb that ends the sheet ("Guardar", "Crear"): it is the name of the check in the head. With it, the body and the check are one form: Enter in a single-line field submits it. When `onsubmit` is set, the sheet cancels the native submit and calls it, except for a button of the body with its own `formaction`, which submits natively. */
    doneLabel?: string;
    /** What a screen reader hears on the check when `doneLabel` leaves out what is saved: "Guardar platillo". It is not drawn. */
    doneName?: string;
    /** There is nothing to save yet: neither a tap on the check nor Enter in a single-line field submits. The other submit buttons of the body, and closing or going back, work as always. Without script the check stays enabled. */
    doneDisabled?: boolean;
    /** Called by the check, and by Enter in a single-line field. */
    onsubmit?: (event: SubmitEvent) => void;
    /** Where the form goes without script, and how. */
    formaction?: string;
    formmethod?: string;
    /** The one action on the right of the head of a sheet with no check, facing close or back: an icon button with this path of a 960 icon, named by `label`. With `doneLabel` the check takes its place. */
    headAction?: {
        icon: string;
        label: string;
        onclick: () => void;
    };
    /** @internal Only for SidePanel, whose tablet sheet has the view mode at the right of the head (15c Desktop screens, Modo de vista): not public API. */
    internalHeadEnd?: Snippet;
    /** @internal Only for SidePanel: the status of a detail sheet, first in the detail line of its head (09b Detail sheet): not public API. */
    internalHeadStatus?: Snippet;
    /** @internal Only for SidePanel: a detail sheet, 24 under its head (`t-sheet--detail`): not public API. */
    internalDetail?: boolean;
    /** The lower zone: the actions over the whole of what the sheet shows, as deleting it. The last of the content, it scrolls with it. */
    actions?: Snippet;
    children: Snippet;
}
declare const Sheet: import("svelte").Component<Props, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
