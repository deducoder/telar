// Waiting for a piece to stop moving: what a test of a product would otherwise guess with a pause.

/** How long each wait of a helper lasts without a `timeout`, in ms. */
export const TIMEOUT = 5000;

/** Between one look at the piece and the next, in ms. */
const BETWEEN = 50;

/**
 * The box of the piece and the time of the last frame the page drew, or nothing while it has an animation that ends still running
 * or once it has left the page. Between two frames a box can be of an instant no frame draws, and what settles a piece once its
 * animation ends (a sheet does it in the next frame) has not run yet: two looks only count in two frames.
 */
const look = (el) => {
	if (!el.isConnected) return null;
	if (el.getAnimations({ subtree: true }).some((one) => one.playState === 'running' && one.effect.getComputedTiming().endTime !== Infinity)) return null;
	const { x, y, width, height } = el.getBoundingClientRect();
	return { box: `${x} ${y} ${width} ${height}`, frame: el.ownerDocument.timeline?.currentTime ?? null };
};

/**
 * Comes back when the piece has no animation that ends still running (a spinner that turns for ever does not count) and is
 * drawn in the same box in two frames of the page in a row. Svelte, the stylesheet and `element.animate` all run as animations of the
 * browser, so this sees an entrance, a slide and the clip of a change of height. The time is counted by the test and not
 * by the page, so a test that stops the clock of the page does not stop the wait.
 * @param {import('playwright-core').Locator} locator
 * @param {{ timeout: number, what: string }} options `timeout` 0 means no limit, as in Playwright.
 */
export async function still(locator, { timeout, what }) {
	const until = timeout ? Date.now() + timeout : Infinity;
	// Undefined until the first look comes back; null while the piece moves; else its box and the frame it was first seen in
	let last;
	do {
		// The locator is looked up each time: a piece that replaced another one is the one watched from then on
		let box;
		try {
			box = await locator.evaluate(look, undefined, { timeout: timeout ? Math.max(until - Date.now(), 1) : 0 });
		} catch (error) {
			// A look has only the time that is left: when it ends during one, what did not happen is that a piece already seen came to rest
			if (last !== undefined && error.name === 'TimeoutError') break;
			throw error;
		}
		// The same box in a later frame; where a page has no frame time, in the next look
		if (box !== null && last && box.box === last.box && (box.frame === null || box.frame !== last.frame)) return;
		if (box === null || !last || box.box !== last.box) last = box;
		await new Promise((resolve) => setTimeout(resolve, BETWEEN));
	} while (Date.now() < until);
	throw new Error(`telar/testing: ${what} did not come to rest in ${timeout} ms`);
}
