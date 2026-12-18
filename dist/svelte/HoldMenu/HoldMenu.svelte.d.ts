import '../shared/hold.js';
interface Props {
    /** The option that goes where the link leads. */
    openLabel: string;
    /** The option that copies the address of the link. */
    copyLabel: string;
    /** The option that opens the share sheet of the phone; it is not shown on a phone that has none. */
    shareLabel: string;
    /** The name of the menu for a screen reader. */
    label: string;
    /** What the toast says once the address is copied. */
    copiedLabel: string;
    /** What the toast says when the phone did not let it be copied. */
    copyFailedLabel: string;
}
declare const HoldMenu: import("svelte").Component<Props, {}, "">;
type HoldMenu = ReturnType<typeof HoldMenu>;
export default HoldMenu;
