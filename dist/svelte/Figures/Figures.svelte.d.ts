import '../shared/hold.js';
interface Figure {
    /** What the figure counts. */
    label: string;
    /** The figure as it is read, already written by the product: Telar gives it no format. */
    value: string;
    /** How it changed, in words («12 más que ayer»), never only an arrow or a sign. */
    change?: string;
}
interface Props {
    /** The figures, up to four: with more, none stands out and a list reads better. They take their place by the width of theirs. */
    items: Figure[];
    /** What the figures are of, for a screen reader, where no title says it. */
    label?: string;
}
declare const Figures: import("svelte").Component<Props, {}, "">;
type Figures = ReturnType<typeof Figures>;
export default Figures;
