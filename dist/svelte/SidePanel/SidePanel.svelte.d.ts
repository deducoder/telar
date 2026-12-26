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
    /** Whether the detail is open. With zones it opens and closes the panel. In the fixed form a sheet and the dialog need it: on desktop the panel exists while the product renders it. */
    open?: boolean;
    /** What the panel is for a screen reader. It is not drawn: the title a person sees goes in `header`. */
    label: string;
    /** How wide it is, in px, while it fits beside the page. */
    width?: number;
    /** Over the content, always in sight. */
    header?: Snippet;
    /** What scrolls when it does not fit in the panel. */
    children: Snippet;
    /** Under the content, always in sight. */
    footer?: Snippet;
    title?: string;
    /** The time of the detail, under the title. */
    time?: string;
    optionsLabel?: string;
    /** The button that turns the panel or the sheet into the dialog (open_in_full). The sheet of a phone has none. */
    viewLabel?: string;
    /** The button that turns the dialog back into the panel or the sheet (close_fullscreen). */
    panelLabel?: string;
    closeLabel?: string;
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
}
/** What a panel with zones takes. The rest is of the fixed form, which leaves in v0.16.0. */
type Zones = 'open' | 'label' | 'width' | 'header' | 'children' | 'footer';
/** A panel has the zones of the product, or the fixed form: its title and the texts of its buttons. Neither takes what is of the other. */
type Kind = {
    [name in Exclude<keyof Props, Zones>]?: undefined;
} | {
    title: string;
    optionsLabel: string;
    viewLabel: string;
    closeLabel: string;
    width?: undefined;
    header?: undefined;
    footer?: undefined;
};
type $$ComponentProps = Props & Kind;
declare const SidePanel: import("svelte").Component<$$ComponentProps, {}, "open" | "view">;
type SidePanel = ReturnType<typeof SidePanel>;
export default SidePanel;
