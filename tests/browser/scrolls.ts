import type { FixturePage, Point } from './harness';

/** A panel that opens next to something: what opens it, its panel while it is open, and what holds them that scrolls (`null` is the page). */
export interface Opened {
	opener: string;
	panel: string;
	holder: string | null;
}

/** An open panel of Telar. */
export const PANEL = '.t-menu-wrap:not(.t-holdmenu):not(.is-closed)';

export const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
export const isOpen = async (page: FixturePage) => (await page.raw.locator(PANEL).count()) > 0;
export const scrolled = (page: FixturePage, holder: string | null) => page.raw.evaluate((holder) => (holder ? document.querySelector(holder)! : document.scrollingElement!).scrollTop, holder);

/** Moves what scrolls to a place as a script does, with nobody scrolling. */
export async function put(page: FixturePage, holder: string | null, to: number): Promise<void> {
	await page.raw.evaluate(([holder, to]) => (holder ? document.querySelector(holder)! : document.scrollingElement!).scrollTo({ top: to, behavior: 'instant' }), [holder, to] as const);
	await frames(page);
}

/** Opens it with a click and waits until it is at rest. */
export async function open(page: FixturePage, { opener, panel }: Opened): Promise<void> {
	await page.raw.locator(opener).click();
	await page.raw.waitForFunction((panel) => document.querySelector(panel)?.getAnimations().length === 0, panel);
	await frames(page);
}

/** Which side of what opens it the panel is at. */
export const sideOf = (page: FixturePage, { opener, panel }: Opened) =>
	page.raw.evaluate(([opener, panel]) => (document.querySelector(panel)!.getBoundingClientRect().top < document.querySelector(opener)!.getBoundingClientRect().top ? 'over' : 'under'), [opener, panel] as const);

/** Notes from now on, in every frame, the side of the open panel. What it returns says each one it was at. */
export async function sides(page: FixturePage, { opener, panel }: Opened): Promise<() => Promise<string[]>> {
	await page.raw.evaluate(
		([opener, panel]) => {
			const seen = new Set<string>();
			(window as unknown as { __sides: Set<string> }).__sides = seen;
			requestAnimationFrame(function look() {
				const one = document.querySelector(panel);
				if (one) seen.add(one.getBoundingClientRect().top < document.querySelector(opener)!.getBoundingClientRect().top ? 'over' : 'under');
				requestAnimationFrame(look);
			});
		},
		[opener, panel] as const
	);
	await frames(page);
	return () => page.raw.evaluate(() => [...(window as unknown as { __sides: Set<string> }).__sides]);
}

/** Leaves the open panel 1 px before the place where it would go to its other side. A script takes it there, which does not close it. */
export async function nearTurn(page: FixturePage, one: Opened): Promise<void> {
	const from = await scrolled(page, one.holder);
	const again = async () => {
		await page.raw.keyboard.press('Escape');
		await page.raw.waitForFunction((panel) => !document.querySelector(panel), one.panel);
		await put(page, one.holder, from);
		await open(page, one);
	};
	/** The first place, going back from `start`, where it is at the other side. */
	const turns = async (start: number, step: number) => {
		for (let at = start; at >= 0; at -= step) {
			await put(page, one.holder, at);
			if ((await sideOf(page, one)) === 'over') return at;
		}
		throw new Error('the panel never goes to its other side');
	};
	if ((await sideOf(page, one)) !== 'under') throw new Error('the panel has to open under');
	const about = await turns(from, 20);
	await again();
	const exact = await turns(Math.min(from, about + 20), 1);
	await again();
	await put(page, one.holder, exact + 1);
	if ((await sideOf(page, one)) !== 'under') throw new Error('the panel is already at its other side');
}

/** The wheel over a point of the window. */
export async function wheel(page: FixturePage, by: number, at: Point): Promise<void> {
	await page.raw.mouse.move(at.x, at.y);
	await page.raw.mouse.wheel(0, by);
}

export const middle = async (page: FixturePage, selector: string): Promise<Point> => {
	const { left, right, top, bottom } = await page.rect(selector);
	return { x: (left + right) / 2, y: (top + bottom) / 2 };
};

/** A finger that goes `by` px from a point and stops before it lifts, so nothing goes on without it. */
export async function drag(page: FixturePage, from: Point, by: number): Promise<void> {
	const finger = await page.finger();
	await finger.down(from);
	for (let step = 1; step <= 10; step++) {
		await finger.move({ x: from.x, y: from.y + (by * step) / 10 });
		await frames(page);
	}
	for (let step = 0; step < 10; step++) {
		await finger.move({ x: from.x, y: from.y + by + (step % 2) });
		await frames(page);
	}
	await finger.up();
}
