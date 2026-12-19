export interface ContentsPage {
    title: string;
    href: string;
}
/** The pages of a section that go together, under the label of their family; with no label they go loose. */
export interface ContentsGroup {
    label?: string;
    pages: ContentsPage[];
}
export interface ContentsSection {
    title: string;
    /** The page of the section itself: its name leads to it, and only its arrow folds. */
    href?: string;
    groups: ContentsGroup[];
}
/** A page on its own, as the start of the site, or a section that folds. */
export type ContentsItem = ContentsPage | ContentsSection;
import '../shared/hold.js';
interface Props {
    /** The name of the nav: "Documentación". */
    label: string;
    /** The loose pages and the sections, in their order. */
    items: ContentsItem[];
    /** The `href` of the page that is open: it is marked, and its section is open. */
    current?: string;
    /** The name of the arrow of a section that has its own page: "Páginas de Instalar". */
    openLabel?: (section: string) => string;
}
declare const Contents: import("svelte").Component<Props, {}, "">;
type Contents = ReturnType<typeof Contents>;
export default Contents;
