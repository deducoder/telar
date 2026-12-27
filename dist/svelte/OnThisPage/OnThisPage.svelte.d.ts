export interface PageSection {
    /** The `id` of the heading of the section in the page. */
    id: string;
    title: string;
    /** A section inside another one: it goes indented. */
    sub?: boolean;
}
import '../shared/hold.js';
import { type Breadcrumb } from '../Breadcrumbs/Breadcrumbs.svelte';
interface Props {
    sections: PageSection[];
    /** "En esta página": the heading of the rail, the name of the nav, the line of the row and the title of the sheet or the dialog. */
    label: string;
    /** The name of the close button of the sheet or the dialog. */
    closeLabel: string;
    /** A phone: a row that says where you are and opens the list, in a sheet or, from 600, in a dialog, instead of the rail. */
    compact?: boolean;
    /** A bar that says the section on screen, which one it is of all of them and how far the person is. It opens nothing: beside it, the rail or the row are where a section is chosen. */
    progress?: boolean;
    /** A phone: a row of pills that stays at the top of the page, marks the section on screen and takes the page to the one tapped. A section inside another one has no pill of its own. */
    pills?: boolean;
    /** Every level of the product down to this page, which is the last one: the bar says them before the position once the title of the page has gone under the top bar, as links from 1024 and as text on a phone. */
    breadcrumbs?: Breadcrumb[];
    /** The name of that route for a screen reader: "Dónde estás". It goes with `breadcrumbs`. */
    breadcrumbsLabel?: string;
    /** Deprecated: use `breadcrumbs`. The crumbs of the page as one text ("Foundations / Radius"). */
    where?: string;
    /** The `id` of the title of the page, whose leaving brings the crumbs. */
    title?: string;
    /** The position among the sections, sub-sections counted ("5 de 10"). The bar needs it. */
    position?: (n: number, total: number) => string;
    /** The address is of these sections: choosing one leaves its `#id` there, and an address that names one opens there. Turn it off where it is not: an example, a panel over a screen. */
    address?: boolean;
    /** The `id` of the section on screen, kept by the component while the page scrolls. */
    current?: string;
}
declare const OnThisPage: import("svelte").Component<Props, {}, "current">;
type OnThisPage = ReturnType<typeof OnThisPage>;
export default OnThisPage;
