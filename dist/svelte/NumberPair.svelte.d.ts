interface Props {
    /** The number that limits the other: the second never goes above it. */
    first: number;
    second: number;
    /** Labels of the two fields, and of the buttons of both. */
    firstLabel: string;
    secondLabel: string;
    decreaseLabel: string;
    increaseLabel: string;
    /** The value of the pair in words, like "Paga 2 de cada 3.". It is the product's: it changes with either number. */
    help: string;
    /** The lowest either number goes. */
    min?: number;
    /** The highest the first number goes. */
    max?: number;
}
declare const NumberPair: import("svelte").Component<Props, {}, "first" | "second">;
type NumberPair = ReturnType<typeof NumberPair>;
export default NumberPair;
