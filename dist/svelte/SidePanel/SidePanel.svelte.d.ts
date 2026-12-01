import '../shared/hold.js';
import { type Snippet } from 'svelte';
type Mode = 'panel' | 'dialog';
interface Confirmation {
    title: string;
    message: string;
    confirmLabel: string;
    /** What takes the person back to the detail: "Back". */
    cancelLabel: string;
    destructive?: boolean;
    onconfirm?: () => void;
    /** The person went back: the product drops the confirmation. */
    oncancel?: () => void;
}
interface Props {
    /** Whether the detail is open. A sheet and the dialog need it: on desktop the panel exists while the product renders it. */
    open?: boolean;
    title: string;
    /** The time of the detail, under the title. */
    time?: string;
    /** What the panel is for a screen reader. */
    label: string;
    optionsLabel: string;
    /** The button that turns the panel or the sheet into the dialog (open_in_full). The sheet of a phone has none. */
    viewLabel: string;
    /** The button that turns the dialog back into the panel or the sheet (close_fullscreen). */
    panelLabel?: string;
    closeLabel: string;
    /** A badge with the state of the detail, between the head and the body. */
    status?: Snippet;
    /** The decisions: at the bottom in two columns in the panel and at the right in the dialog; in the sheet they close the scrolling content (never fixed), two in two columns, the secondary at the left, and a single one at full width. */
    actions?: Snippet;
    /** A decision is running: the detail does not close until it ends, by its close button, Escape, the veil or a swipe down. The product marks the decision itself with `busy` on its button. */
    busy?: boolean;
    /** How the detail shows: in the panel (a sheet below 1024) or in the centered dialog. It is remembered in `viewKey`. */
    view?: Mode;
    /** Where the mode is kept on this device. */
    viewKey?: string;
    /** A question to confirm before something happens. Never two dialogs at once: over a panel or a sheet it opens on top; over the view dialog it takes its place under the same veil, and going back returns the view dialog as it was. */
    confirmation?: Confirmation;
    /** The options button of the desktop panel and of the view dialog. The sheet has no menu: the product opens the options from the menu of the card or the row. */
    onoptions?: () => void;
    onview?: (mode: Mode) => void;
    onclose?: () => void;
    children: Snippet;
}
declare const SidePanel: import("svelte").Component<Props, {}, "open" | "view">;
type SidePanel = ReturnType<typeof SidePanel>;
export default SidePanel;
