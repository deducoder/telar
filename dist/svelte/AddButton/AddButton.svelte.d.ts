import '../shared/hold.js';
import type { MouseEventHandler } from 'svelte/elements';
interface Props {
    /** What it adds, as the product says it: «Agregar elemento». */
    label: string;
    /** What a screen reader hears when `label` leaves out what is added because its place says it: «Agregar elemento» for «Agregar». */
    name?: string;
    /** Leads to add on another screen: a link (`<a>`), which works without JavaScript. */
    href?: string;
    /** Adds here: the action of the button. */
    onclick?: MouseEventHandler<HTMLButtonElement>;
    /** Nothing more can be added, for example when a list reaches its most rows: it is a disabled button, also when it has `href`. */
    disabled?: boolean;
}
declare const AddButton: import("svelte").Component<Props, {}, "">;
type AddButton = ReturnType<typeof AddButton>;
export default AddButton;
