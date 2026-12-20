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
    /** The value chosen; none while nothing is. */
    value: string | undefined;
    /** Name of the group, and title of the sheet that opens when there are more than six options. */
    label: string;
    /** The row that opens the sheet says it while nothing is chosen: "Elige una". */
    placeholder: string;
    doneLabel: string;
    closeLabel: string;
    /** Opens as a section of the sheet under it, as the canvas draws it. */
    section?: boolean;
    onchange?: (value: string) => void;
}
declare const OneChoice: import("svelte").Component<Props, {}, "value">;
type OneChoice = ReturnType<typeof OneChoice>;
export default OneChoice;
