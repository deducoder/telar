import type { Page } from 'playwright';

/**
 * Does `act` and holds what it sets moving inside `within` at `ms` of its own time, so a test acts or reads in the middle of a
 * movement on any machine: a pause of that long ends after the movement on a slow one. It fails if the movement is over by then.
 * What it gives back lets go on what is still held; what the piece stopped meanwhile stays stopped.
 */
export async function midway(page: Page, within: string, ms: number, act: () => Promise<unknown>): Promise<() => Promise<void>> {
	// Until `act` begins: what moved before it does not count
	await page.evaluate((within) => {
		(window as unknown as { __before: Set<Animation> }).__before = new Set(document.querySelector(within)!.getAnimations({ subtree: true }));
	}, within);
	const held = page.evaluate(
		async ({ within, ms }) => {
			const win = window as unknown as { __before: Set<Animation>; __midway: Animation[] };
			const until = performance.now() + 5000;
			const started = () => document.querySelector(within)!.getAnimations({ subtree: true }).filter((one) => !win.__before.has(one));
			// Stopped as soon as the page changes: on a slow one the next frame may come with the movement over
			const changes = new MutationObserver(() => started().forEach((one) => one.pause()));
			changes.observe(document, { subtree: true, childList: true, attributes: true });
			let moving: Animation[] = [];
			while (!moving.length) {
				if (performance.now() > until) throw new Error('nothing moves');
				await new Promise((resolve) => requestAnimationFrame(resolve));
				moving = started();
			}
			changes.disconnect();
			for (const one of moving) {
				one.pause();
				one.currentTime = ms;
			}
			if (!moving.some((one) => ms < Number(one.effect!.getComputedTiming().endTime))) throw new Error(`the movement is over at ${ms} ms`);
			win.__midway = moving;
		},
		{ within, ms }
	);
	await Promise.all([held, act()]);
	return () => page.evaluate(() => (window as unknown as { __midway: Animation[] }).__midway.forEach((one) => one.playState === 'paused' && one.play()));
}

/**
 * From now on, what a piece animates by script on `selector` is born still, at its start, so a test reads it there or moves it by its own
 * time: a page that draws late gives the first frame of a movement that is already over. What it gives back stops holding the next ones.
 */
export async function bornStill(page: Page, selector: string): Promise<() => Promise<void>> {
	await page.evaluate((selector) => {
		const win = window as unknown as { __animate: typeof Element.prototype.animate };
		win.__animate = Element.prototype.animate;
		Element.prototype.animate = function (...given) {
			const one = win.__animate.apply(this, given);
			if (this.matches(selector)) one.pause();
			return one;
		};
	}, selector);
	return () => page.evaluate(() => void (Element.prototype.animate = (window as unknown as { __animate: typeof Element.prototype.animate }).__animate));
}
