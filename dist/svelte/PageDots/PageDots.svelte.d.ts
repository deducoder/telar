import '../shared/hold.js';
interface Props {
    /** How many items the element before it that slides sideways one at a time has. With fewer than two there are no dots. */
    count: number;
    /** What a screen reader hears of the place of each card, like "1 de 3". */
    position: (n: number, total: number) => string;
}
declare const PageDots: import("svelte").Component<Props, {}, "">;
type PageDots = ReturnType<typeof PageDots>;
export default PageDots;
