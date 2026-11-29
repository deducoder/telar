import '../shared/hold.js';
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
    /** The product's choice for the menu of the language link when it is held: `menu` or `none`. Without it, telar.css decides. */
    langHold?: 'menu' | 'none';
    /** The product's choice for the menu of the history link when it is held: `menu` or `none`. Without it, telar.css decides. */
    historyHold?: 'menu' | 'none';
}
declare const PubHead: import("svelte").Component<Props, {}, "">;
type PubHead = ReturnType<typeof PubHead>;
export default PubHead;
