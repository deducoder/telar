import '../shared/hold.js';
interface Confirm {
    title: string;
    message: string;
    /** The answer that deletes: "Eliminar". */
    confirmLabel: string;
    /** "Cancelar" when the product passes none. */
    cancelLabel?: string;
}
interface Props {
    /** The action at the end of the sheet: "Eliminar", when the sheet already says what it deletes. */
    label: string;
    /** What a screen reader hears when `label` leaves out what is deleted: "Eliminar sección". */
    name?: string;
    confirm: Confirm;
    /** It cannot be deleted: the action is at half and does not answer. */
    disabled?: boolean;
    /** Why it cannot be deleted, under the action. */
    disabledReason?: string;
    /** Deletes; without it, the confirmation sends the fields of the sheet to `formaction`. One of the two is always given. */
    onconfirm?: () => void;
    /** Where the fields of the sheet go to delete, also on a page without JavaScript. */
    formaction?: string;
    formmethod?: 'get' | 'post';
}
declare const SheetDelete: import("svelte").Component<Props, {}, "">;
type SheetDelete = ReturnType<typeof SheetDelete>;
export default SheetDelete;
