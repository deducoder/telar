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
    closeLabel?: string;
    /** The name of the back arrow of a section. */
    backLabel?: string;
    /** One more screen of the sheet that is open. A sheet written in the content of another is one by default. */
    section?: boolean;
    /** The action is saving: the sheet does not close until it ends. */
    busy?: boolean;
    /** Before the person closes it or goes back from a section, with how: Escape, a tap out of it, a pull down, or the close or the arrow that Telar draws; `false` keeps it open. A tap out or a pull down asks each section that is open too, the one on top first. It does not hear what the product closes. */
    beforeclose?: (by: 'escape' | 'veil' | 'drag' | 'close') => boolean | void;
    onclose?: () => void;
    /** @internal What goes at the right of the head. No piece of Telar uses it since v0.16.0: not public API. */
    internalHeadEnd?: Snippet;
    /** @internal The status of a detail sheet, first in the detail line of its head. No piece of Telar uses it since v0.16.0: not public API. */
    internalHeadStatus?: Snippet;
    /** @internal A detail sheet, 24 under its head (`t-sheet--detail`). No piece of Telar uses it since v0.16.0: not public API. */
    internalDetail?: boolean;
    /** What scrolls when it does not fit. */
    children: Snippet;
}
/** A sheet has the head of the product and a name, or the title and the close that Telar draws. */
type Kind = {
    header: Snippet;
    label: string;
    title?: undefined;
    closeLabel?: undefined;
} | {
    header?: undefined;
    title: string;
    closeLabel: string;
};
type $$ComponentProps = Props & Kind;
declare const Sheet: import("svelte").Component<$$ComponentProps, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
