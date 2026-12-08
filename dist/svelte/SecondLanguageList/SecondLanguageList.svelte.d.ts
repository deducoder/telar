import '../shared/hold.js';
interface Props {
    /** The rows of the main list: their order, how many there are and their name. */
    source: {
        id: string;
        name: string;
    }[];
    /** What is written for each row, by its id: it stays with its row when the row moves. A row that leaves the main list is
     * no longer drawn, and its text stays here for the product to keep or drop. */
    values: Record<string, string>;
    /** The label of every field, e.g. «Nombre en inglés». */
    label: string;
    /** The name each field is sent with in its form, also without JavaScript: once per row, in the order of the main list. */
    name?: string;
    /** An error of the product on a row, by its id: its field turns red and the text goes in a line under it. */
    errors?: Record<string, string>;
    /** The line under a row with an error, from its position (1 is the first) and the text of its error, like «Fila 2: falta el
     * nombre». Without it the line is the text alone. */
    errorLine?: (position: number, text: string) => string;
    /** The help under the list. */
    help?: string;
}
declare const SecondLanguageList: import("svelte").Component<Props, {}, "values">;
type SecondLanguageList = ReturnType<typeof SecondLanguageList>;
export default SecondLanguageList;
