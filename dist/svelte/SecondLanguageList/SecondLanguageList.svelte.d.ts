import '../shared/hold.js';
interface Props {
    /** The rows of the main list: their order, how many there are and their name. */
    source: {
        id: string;
        name: string;
    }[];
    /** The label of every field, e.g. «Nombre en inglés». */
    label: string;
    /** The help under the list. */
    help?: string;
}
declare const SecondLanguageList: import("svelte").Component<Props, {}, "">;
type SecondLanguageList = ReturnType<typeof SecondLanguageList>;
export default SecondLanguageList;
