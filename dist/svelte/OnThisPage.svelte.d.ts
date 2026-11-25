export interface PageSection {
    /** The `id` of the heading of the section in the page. */
    id: string;
    title: string;
    /** A section inside another one: it goes indented. */
    sub?: boolean;
}
interface Props {
    sections: PageSection[];
    /** "En esta página": the heading of the rail, the name of the nav, the line of the row and the title of the sheet. */
    label: string;
    /** The name of the close button of the sheet. */
    closeLabel: string;
    /** A phone: a row that says where you are and opens the list in a sheet, instead of the rail. */
    compact?: boolean;
    /** The `id` of the section on screen, kept by the component while the page scrolls. */
    current?: string;
}
declare const OnThisPage: import("svelte").Component<Props, {}, "current">;
type OnThisPage = ReturnType<typeof OnThisPage>;
export default OnThisPage;
