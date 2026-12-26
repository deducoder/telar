import '../shared/hold.js';
import { type Snippet } from 'svelte';
interface Props {
    open?: boolean;
    size?: 'half' | 'full';
    /** What a screen reader calls it. It is not drawn. Without it, the title. */
    label?: string;
    /** Over the content, always in sight, in place of the head that Telar draws. It is dragged as that one. */
    header?: Snippet;
    /** Under the content, always in sight; the keyboard of a phone covers it. */
    footer?: Snippet;
    title?: string;
    subtitle?: string;
    closeLabel?: string;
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
    /** Before the person closes it or goes back from a section, with how: Escape, a tap out of it, a pull down, or the close or the arrow that Telar draws; `false` keeps it open. A tap out or a pull down asks each section that is open too, the one on top first. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'veil' | 'drag' | 'close') => boolean | void;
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
    /** @internal Only for Choice, OneChoice, MultiChoice, Upload and OnThisPage, whose sheet is of Telar: the product that uses them is not told that the check or the centered form leaves. Not public API. */
    internalHead?: boolean;
    /** What scrolls when it does not fit. */
    children: Snippet;
}
/** What only the head that Telar draws has: next to one of the product it would be ignored, so it is not taken. */
type Drawn = 'title' | 'closeLabel' | 'subtitle' | 'doneLabel' | 'doneName' | 'doneDisabled' | 'onsubmit' | 'formaction' | 'formmethod' | 'headAction' | 'dirty' | 'discardTitle' | 'discardMessage' | 'discardLabel' | 'keepLabel';
/** A sheet has the head of the product and a name, or the title and the close that Telar draws. */
type Kind = ({
    header: Snippet;
    label: string;
} & {
    [Name in Drawn]?: undefined;
}) | {
    header?: undefined;
    title: string;
    closeLabel: string;
};
type $$ComponentProps = Props & Kind;
declare const Sheet: import("svelte").Component<$$ComponentProps, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
