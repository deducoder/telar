import { describe, expect, it } from 'vitest';
import { nativeTouch, openFixture, still, type FixturePage, type OpenOptions, type Point } from './harness';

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

/** Notes from now on, in every frame, where what scrolls is. What it returns says each place it was at, in order. */
export async function trail(page: FixturePage, holder: string | null): Promise<() => Promise<number[]>> {
	await page.raw.evaluate((holder) => {
		const all: number[] = [];
		(window as unknown as { __trail: number[] }).__trail = all;
		requestAnimationFrame(function look() {
			const at = (holder ? document.querySelector(holder)! : document.scrollingElement!).scrollTop;
			if (at !== all.at(-1)) all.push(at);
			requestAnimationFrame(look);
		});
	}, holder);
	await frames(page);
	return () => page.raw.evaluate(() => (window as unknown as { __trail: number[] }).__trail);
}

/**
 * From now on each frame is `ms` for what the page moves by itself, however long the machine takes to draw it: a slow one would be at the end
 * with its first frame. What it returns changes it, and 0 holds the page where it is.
 */
export async function pace(page: FixturePage, ms = 16): Promise<(ms: number) => Promise<void>> {
	const set = (ms: number) => page.raw.evaluate((ms) => void ((window as unknown as { __pace: number }).__pace = ms), ms);
	await set(ms);
	await page.raw.evaluate(() => {
		const draw = window.requestAnimationFrame.bind(window);
		let [frame, now] = [0, 0];
		window.requestAnimationFrame = (run) =>
			draw((at) => {
				if (at !== frame) [frame, now] = [at, now + (window as unknown as { __pace: number }).__pace];
				run(now);
			});
	});
	return set;
}

/** Whether what opens it is in the window. */
export const inWindow = (page: FixturePage, { opener }: Opened) =>
	page.raw.evaluate((opener) => document.querySelector(opener)!.getBoundingClientRect().bottom > 0, opener);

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
	// fixed wait: how long the finger rests before it lifts
	for (let step = 0; step < 10; step++) {
		await finger.move({ x: from.x, y: from.y + by + (step % 2) });
		await frames(page);
	}
	await finger.up();
}

/** A field that opens a panel, in `MenuBoxFixture`: its `field` there, what opens the panel and what it starts with. */
export interface FieldPiece {
	field: 'date' | 'time' | 'city';
	opener: string;
	given: string;
	/** What takes the focus in its panel, when it does not on its own. */
	inside?: string;
}

export const SHEET = '.t-sheet>.body';
const PAGE = { name: 'the page', props: { css: 'overflow:visible' }, holder: null, at: { x: 740, y: 860 } };
const IN_SHEET = { name: 'a sheet', props: { box: 'sheet' }, holder: SHEET, at: { x: 740, y: 860 } };
const PLACES = [PAGE, { name: 'a box of the product', props: { css: 'height:400px' }, holder: '#zone', at: { x: 700, y: 560 } }, IN_SHEET];
type Place = { props: Record<string, string>; holder: string | null };

/** The field with room under it for its panel, on the page or in what holds it, and more to scroll at both sides. */
export async function fieldIn(piece: FieldPiece, place: Place = PAGE, options: OpenOptions = {}): Promise<[FixturePage, Opened]> {
	const { field, given, opener } = piece;
	const page = await openFixture('MenuBoxFixture', { width: 768, height: 900, props: { before: '900', after: '1400', field, given, ...place.props }, ...options });
	await page.raw.waitForSelector(opener);
	if (place.holder === SHEET) await still(page.raw, '.t-sheet');
	await put(page, place.holder, (await scrolled(page, place.holder)) + (await page.rect(opener)).top - (place.holder === SHEET ? 400 : 250));
	return [page, { opener, panel: PANEL, holder: place.holder }];
}
export const inSheet = (piece: FieldPiece, options?: OpenOptions) => fieldIn(piece, IN_SHEET, options);

/** What every field that opens a panel does when a person scrolls. */
export function closesWithTheScroll(piece: FieldPiece): void {
	const { opener, given } = piece;
	const value = (page: FixturePage) => page.raw.textContent('#value');
	const focused = (page: FixturePage) => page.raw.evaluate((opener) => document.activeElement!.matches(opener), opener);

	describe('its open panel when a person scrolls', () => {
		it.each(PLACES)('closes at its side, with the same value, the focus in its field and no jump: the wheel over $name', async (place) => {
			const [page, one] = await fieldIn(piece, place);
			try {
				await open(page, one);
				const from = await scrolled(page, one.holder);
				const seen = await sides(page, one);
				await wheel(page, 40, place.at);
				await expect.poll(() => isOpen(page)).toBe(false);
				await expect.poll(() => focused(page)).toBe(true);
				// It has gone, and the page did not move for it nor opened it again
				await page.raw.waitForFunction(() => !document.querySelector('.t-menu-wrap'));
				await page.settled();
				expect([await scrolled(page, one.holder), await seen(), await value(page), await isOpen(page)]).toEqual([from + 40, ['under'], given, false]);
			} finally {
				await page.close();
			}
		});

		// The focus goes back to its field, and the browser brings into sight what takes it
		it.each([PAGE, IN_SHEET])('leaves $name where the wheel takes it, with its field already out of the window', async (place) => {
			const [page, one] = await fieldIn(piece, place);
			try {
				await open(page, one);
				if (piece.inside) await page.raw.focus(piece.inside);
				const from = await scrolled(page, one.holder);
				const seen = await trail(page, one.holder);
				await wheel(page, 500, place.at);
				await expect.poll(() => isOpen(page)).toBe(false);
				await expect.poll(() => focused(page)).toBe(true);
				await expect.poll(() => scrolled(page, one.holder)).toBe(from + 500);
				await page.settled();
				const all = await seen();
				expect([await inWindow(page, one), all.at(-1)]).toEqual([false, from + 500]);
				expect(all).toEqual(all.toSorted((a, b) => a - b));
			} finally {
				await page.close();
			}
		});

		// Slower than the pause after which a scroll is another one
		it.each([PAGE, IN_SHEET])('closes with the first turn of the wheel over $name also when the page takes 400 ms to draw it', async (place) => {
			const [page, one] = await fieldIn(piece, place, { busy: 400 });
			try {
				await open(page, one);
				const from = await scrolled(page, one.holder);
				await wheel(page, 40, place.at);
				await expect.poll(() => scrolled(page, one.holder)).toBe(from + 40);
				await expect.poll(() => isOpen(page)).toBe(false);
				expect([await value(page), await focused(page)]).toEqual([given, true]);
			} finally {
				await page.close();
			}
		});

		it('does not change sides before it closes, however little the first move is', async () => {
			const [page, one] = await inSheet(piece);
			try {
				await open(page, one);
				await nearTurn(page, one);
				const from = await scrolled(page, SHEET);
				const seen = await sides(page, one);
				await wheel(page, -3, IN_SHEET.at);
				await expect.poll(() => scrolled(page, SHEET)).toBe(from - 3);
				await frames(page);
				expect([await isOpen(page), await seen()]).toEqual([true, ['under']]);
				await wheel(page, -40, IN_SHEET.at);
				await expect.poll(() => isOpen(page)).toBe(false);
				expect([await seen(), await value(page)]).toEqual([['under'], given]);
			} finally {
				await page.close();
			}
		});

		// WebKit of Playwright scrolls with no finger
		it.runIf(nativeTouch()).each([PAGE, IN_SHEET])('closes with a finger that starts on its field and scrolls $name, and stays closed', async (place) => {
			const [page, one] = await fieldIn(piece, place, { touch: true });
			try {
				await open(page, one);
				const from = await scrolled(page, one.holder);
				const seen = await sides(page, one);
				await drag(page, await middle(page, opener), -60);
				await expect.poll(() => isOpen(page)).toBe(false);
				await page.settled();
				expect(await scrolled(page, one.holder)).toBeGreaterThan(from + 20);
				expect([await seen(), await value(page), await focused(page), await isOpen(page)]).toEqual([['under'], given, true, false]);
			} finally {
				await page.close();
			}
		});
	});
}
