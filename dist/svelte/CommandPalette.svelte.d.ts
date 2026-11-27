interface Props {
    open?: boolean;
    /** What the palette is for a screen reader, and the name of its field. */
    label: string;
    /** What the empty field says. */
    placeholder: string;
    /** The name of the button that closes it. */
    closeLabel: string;
}
declare const CommandPalette: import("svelte").Component<Props, {}, "open">;
type CommandPalette = ReturnType<typeof CommandPalette>;
export default CommandPalette;
