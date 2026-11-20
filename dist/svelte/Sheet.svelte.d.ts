import type { Snippet } from 'svelte';
interface Props {
    open?: boolean;
    size?: 'half' | 'full';
    title: string;
    subtitle?: string;
    closeLabel: string;
    section?: boolean;
    dirty?: boolean;
    discardTitle?: string;
    discardMessage?: string;
    discardLabel?: string;
    keepLabel?: string;
    onclose?: () => void;
    headerEnd?: Snippet;
    action?: Snippet;
    children: Snippet;
}
declare const Sheet: import("svelte").Component<Props, {}, "open" | "size">;
type Sheet = ReturnType<typeof Sheet>;
export default Sheet;
