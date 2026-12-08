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
    /** The help under the list. */
    help?: string;
}
declare const SecondLanguageList: import("svelte").Component<Props, {}, "values">;
type SecondLanguageList = ReturnType<typeof SecondLanguageList>;
export default SecondLanguageList;
