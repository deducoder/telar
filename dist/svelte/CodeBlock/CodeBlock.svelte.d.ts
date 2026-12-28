import '../shared/hold.js';
type Version = 'svelte' | 'html';
interface Props {
    /** The code of the example as a Svelte component. */
    svelte?: string;
    /** The same example as the HTML it draws. With both, the head offers the tabs; with one, it shows that one. */
    html?: string;
    /** The name of the file, as the product would save the code. */
    file: string;
    /** What the code is, in words ("Componente OptionGroup", "Solo clases"). */
    kind?: string;
    /** The name of the code for a screen reader. */
    label: string;
    /** The name of its copy button. Without it there is none: for a page that already copies the code from another place. */
    copyLabel?: string;
    /** What the head says for 2 s after copying. */
    copiedLabel?: string;
    /** For a phone: no kind, narrower line numbers. */
    compact?: boolean;
    /** The version that shows. */
    tab?: Version;
    oncopy?: (code: string, tab: Version) => void;
    oncopyerror?: (code: string, tab: Version) => void;
}
declare const CodeBlock: import("svelte").Component<Props, {}, "tab">;
type CodeBlock = ReturnType<typeof CodeBlock>;
export default CodeBlock;
