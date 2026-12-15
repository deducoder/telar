import '../shared/hold.js';
import type { Snippet } from 'svelte';
interface Figure {
    label: string;
    value: string;
}
interface Props {
    /** The name of the thing; a long one goes to two lines before the settings. */
    title: string;
    /** Its status, plain (`<Badge plain …>`), first in the detail line of the head. */
    status?: Snippet;
    /** The rule of the thing, after the status in the detail line. */
    rule?: string;
    /** How it is going: three figures, each with its label, under the head. A paused or finished thing keeps them. */
    figures?: Figure[];
    /** The line in place of the figures, such as when a scheduled thing starts. */
    note?: string;
    /** The name of the settings button for a screen reader. */
    settingsLabel?: string;
    /** The page of the settings of this thing: with it they are a link there, which opens without JavaScript too, in place of the button. */
    settingsHref?: string;
    /** Opens the settings of this thing: its only icon button, at the end of the head, also when the page shows one card alone. On the link of `settingsHref` it hears the click, and the link goes on to its page unless the click is cancelled (`event.preventDefault()`). */
    onsettings?: (event: MouseEvent) => void;
}
declare const OverviewCard: import("svelte").Component<Props, {}, "">;
type OverviewCard = ReturnType<typeof OverviewCard>;
export default OverviewCard;
