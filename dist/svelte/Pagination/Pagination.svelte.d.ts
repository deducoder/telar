import '../shared/hold.js';
interface Props {
    /** The page that is open, from 1. One that does not exist is taken as the first or the last. */
    page: number;
    /** How many there are. With one there is nowhere to go, and nothing is drawn. */
    pages: number;
    /** The address of each page: each one is a link, so it can be shared and works without JavaScript. */
    href: (page: number) => string;
    /** What the pages are of, for a screen reader («Páginas de clientes»). */
    label: string;
    previousLabel: string;
    nextLabel: string;
    /** What a screen reader hears of a number («Página 4»). */
    pageLabel: (page: number) => string;
    /** What is read between the arrows where the numbers do not fit, as on a phone («Página 4 de 12»). */
    countLabel: (page: number, pages: number) => string;
}
declare const Pagination: import("svelte").Component<Props, {}, "">;
type Pagination = ReturnType<typeof Pagination>;
export default Pagination;
