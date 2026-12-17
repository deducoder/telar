import '../shared/hold.js';
interface Option {
    value: string;
    label: string;
    /** A second line under the name, such as what the option does or the reason it cannot be chosen. */
    detail?: string;
    disabled?: boolean;
}
interface Props {
    options: Option[];
    /** The values chosen, in the order of `options`. */
    value: string[];
    /** Name of the group, and title of the sheet that opens when there are more than six options. */
    label: string;
    /** The names of what is chosen, as the first line of the row: "Dos, Cinco". */
    summary: (chosen: Option[]) => string;
    /** The count, as the second line of the row: "2 de 9". */
    count: (chosen: number, total: number) => string;
    doneLabel: string;
    closeLabel: string;
    /** Opens as a section of the sheet under it, as the canvas draws it. */
    section?: boolean;
    onchange?: (value: string[]) => void;
}
declare const MultiChoice: import("svelte").Component<Props, {}, "value">;
type MultiChoice = ReturnType<typeof MultiChoice>;
export default MultiChoice;
