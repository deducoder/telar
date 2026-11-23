import { type Snippet } from 'svelte';
interface Props {
    /** Whether the detail is open. Only a sheet needs it: on desktop the panel exists while the product renders it. */
    open?: boolean;
    title: string;
    /** The time of the detail, under the title. */
    time?: string;
    /** What the panel is for a screen reader. */
    label: string;
    optionsLabel: string;
    viewLabel: string;
    closeLabel: string;
    /** A badge with the state of the detail, between the head and the body. */
    status?: Snippet;
    /** The buttons at the bottom, in two columns. */
    actions?: Snippet;
    onoptions?: () => void;
    onview?: () => void;
    onclose?: () => void;
    children: Snippet;
}
declare const SidePanel: import("svelte").Component<Props, {}, "open">;
type SidePanel = ReturnType<typeof SidePanel>;
export default SidePanel;
