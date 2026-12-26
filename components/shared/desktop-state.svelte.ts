/** What the pieces of a desktop screen tell each other: how many side panels are open, so the navigation steps aside. */
export const desk = $state({ panels: 0 });

// Counted apart: in the cleanup of an effect, Svelte reads a state as it was before the change, and counting on it would undo what another
// panel said in that same change
let open = 0;

/** A panel opens (1) or closes (-1). */
export function count(by: 1 | -1) {
	open += by;
	desk.panels = open;
}
