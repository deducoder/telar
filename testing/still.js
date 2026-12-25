// Waiting for a piece to stop moving: what a test of a product would otherwise guess with a pause.

/** How long each wait of a helper lasts without a `timeout`, in ms. */
export const TIMEOUT = 5000;

/** Between one look at the piece and the next, in ms. */
const BETWEEN = 50;

/**
 * How many frames the page draws with the piece in the same box before it counts as at rest. A change that is asked for in the
 * frame of an event, but that a page starts some frames later (it waits for its data or for the layout of another piece), has not
 * moved anything yet when the piece is first seen: it is waited for through the five frames that follow the first.
 */
const FRAMES = 6;

/**
 * The box of the piece and the time of the last frame the page drew, or nothing while it has an animation that ends still running
 * or once it has left the page. Between two frames a box can be of an instant no frame draws, and what settles a piece once its
 * animation ends (a sheet does it in the next frame) has not run yet: looks only count when each is in a frame of its own.
 */
const look = (el) => {
	if (!el.isConnected) return null;
	if (el.getAnimations({ subtree: true }).some((one) => one.playState === 'running' && one.effect.getComputedTiming().endTime !== Infinity)) return null;
	const { x, y, width, height } = el.getBoundingClientRect();
	return { box: `${x} ${y} ${width} ${height}`, frame: el.ownerDocument.timeline?.currentTime ?? null };
};

/**
 * Comes back when the piece has no animation that ends still running (a spinner that turns for ever does not count) and is
 * drawn in the same box in six frames of the page in a row. Svelte, the stylesheet and `element.animate` all run as animations of the
 * browser, so this sees an entrance, a slide and the clip of a change of height. The time is counted by the test and not
 * by the page, so a test that stops the clock of the page does not stop the wait.
 * @param {import('playwright-core').Locator} locator
 * @param {{ timeout: number, what: string }} options `timeout` 0 means no limit, as in Playwright.
 */
export async function still(locator, { timeout, what }) {
	const until = timeout ? Date.now() + timeout : Infinity;
	// Undefined until the first look comes back; null while the piece moves; else its box, the last frame it was seen in and in how many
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
		if (box !== null && last && box.box === last.box) {
			// The same box in a later frame counts; where a page has no frame time, each look does
			if (box.frame === null || box.frame !== last.frame) {
				last = { box: box.box, frame: box.frame, frames: last.frames + 1 };
				if (last.frames >= FRAMES) return;
			}
		} else last = box === null ? null : { ...box, frames: 1 };
		await new Promise((resolve) => setTimeout(resolve, BETWEEN));
	} while (Date.now() < until);
	throw new Error(`@deducoder/telar/testing: ${what} did not come to rest in ${timeout} ms`);
}
