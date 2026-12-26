/**
 * The pattern «Cambio de contenido» (12 Motion): the piece stays where it is, what was in it leaves to one side and, only once it is
 * gone, what is new comes from the other. `side` is 1 when the new one is ahead and -1 when it is behind; without it, or with less
 * motion, both only fade. Whoever calls it changes the content in between and cancels the one that left, which stays out until then.
 */
export type Side = 1 | -1;
/** Takes out what is shown. */
export declare function contentLeaves(node: Element, side?: Side): Animation;
/** Brings in what is new, `delay` milliseconds later. */
export declare function contentArrives(node: Element, side?: Side, delay?: number): Animation;
