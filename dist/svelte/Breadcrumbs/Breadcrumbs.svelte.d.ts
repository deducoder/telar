export interface Breadcrumb {
    label: string;
    href: string;
}
/** The levels a route shows: the last four, with the page itself. The first ones leave, since the navigation of the product leads to them. */
export declare const shownLevels: <Level>(items: Level[]) => Level[];
import '../shared/hold.js';
interface Props {
    /** Every level of the product down to this page, in order: the last one is the page itself. It is the structure of the product, not the way the person came. */
    items: Breadcrumb[];
    /** The name of the nav, for a screen reader: "Dónde estás". */
    label: string;
    /** @internal Only for OnThisPage, whose bar changes its section and its position at once, beside the route: not public API. */
    internalStill?: boolean;
}
declare const Breadcrumbs: import("svelte").Component<Props, {}, "">;
type Breadcrumbs = ReturnType<typeof Breadcrumbs>;
export default Breadcrumbs;
