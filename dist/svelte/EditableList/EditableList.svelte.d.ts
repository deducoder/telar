import '../shared/hold.js';
interface Row {
    id: string;
    name: string;
    /** Only on a list that has an amount field. */
    amount?: string;
    /** An error of the product on one of the fields of the row. */
    error?: {
        field: 'name' | 'amount';
        text: string;
    };
}
interface Props {
    rows: Row[];
    /** Labels of the name field, of the handle and of the remove and add buttons. */
    nameLabel: string;
    /** The label of the amount field. Without it the list has no amount and the name grows to the remove button. */
    amountLabel?: string;
    moveLabel: string;
    removeLabel: string;
    addLabel: string;
    /** What a screen reader hears of the add button when `addLabel` leaves out what is added: «Agregar tamaño». */
    addName?: string;
    /** The text before the amount, e.g. "+$". */
    prefix?: string;
    /** The help under the list; the product says the max in it. */
    help: string;
    /** The sentence read after a move, e.g. "Option one, position 3 of 8". */
    announce: (row: Row, position: number, total: number) => string;
    /** The most rows there can be; the add button is disabled when they are reached. */
    max?: number;
    onadd?: (row: Row) => void;
    /** A row left: the product shows its Toast with Undo and puts the row back at `index` if asked. */
    onremove?: (row: Row, index: number) => void;
    onreorder?: (rows: Row[]) => void;
    /** A field of the row was left, the moment to validate it. */
    onvalidate?: (row: Row) => void;
    /** The names the fields of each row are sent with in their form, also without JavaScript: once per row, in the order of the rows. */
    names?: {
        name: string;
        amount?: string;
    };
    /** Column headers above the rows, with `nameLabel` and `amountLabel`: each starts where its field starts, and the amount one ends
     * where its field ends. */
    headers?: boolean;
    /** The line under a row with an error, from its position (1 is the first) and the text of its error: it says which row and why,
     * like «Fila 2: el monto no es un número». Without it the line is the text alone. */
    errorLine?: (position: number, text: string) => string;
}
declare const EditableList: import("svelte").Component<Props, {}, "rows">;
type EditableList = ReturnType<typeof EditableList>;
export default EditableList;
