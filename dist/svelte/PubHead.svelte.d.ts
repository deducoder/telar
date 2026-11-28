import './hold.js';
interface Props {
    /** The name of the language button. */
    langLabel: string;
    /** The name of the history button. */
    historyLabel: string;
    /** The language button is a link when it has an address, so it works without script. */
    langHref?: string;
    onlang?: () => void;
    /** The history button shows only when there is history: an address or a handler. */
    historyHref?: string;
    onhistory?: () => void;
    /** Path data of a 960-unit icon; the globe if not given. */
    langIcon?: string;
    /** Path data of a 960-unit icon; the clock with an arrow if not given. */
    historyIcon?: string;
}
declare const PubHead: import("svelte").Component<Props, {}, "">;
type PubHead = ReturnType<typeof PubHead>;
export default PubHead;
