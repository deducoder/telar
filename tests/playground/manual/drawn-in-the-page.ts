import { createSubscriber } from 'svelte/reactivity';

/**
 * The `control` of the states of a piece that draws its field once it is in the page, as the pickers do: they know there whether
 * the device has its own. Who reads it reads it again in the next frame, when the field is already there.
 */
export function drawnInThePage(control: string): () => string {
	const drawn = createSubscriber((update) => {
		const frame = requestAnimationFrame(update);
		return () => cancelAnimationFrame(frame);
	});
	return () => {
		drawn();
		return control;
	};
}
