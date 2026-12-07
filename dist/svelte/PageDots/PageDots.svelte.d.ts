import '../shared/hold.js';
interface Props {
    /** How many cards the full-width row right before it has (`CardRow` with `full`). With fewer than two there are no dots. */
    count: number;
    /** What a screen reader hears of the place of each card, like "1 de 3". */
    position: (n: number, total: number) => string;
}
declare const PageDots: import("svelte").Component<Props, {}, "">;
type PageDots = ReturnType<typeof PageDots>;
export default PageDots;
