import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const BUTTON = 'button[aria-haspopup="dialog"]';
const WRAP = '.t-popover-wrap';

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('PopoverFixture', { width: 390, height: 700, props: { x: '120', after: '1400', ...props }, ...options });
const open = async (page: FixturePage) => {
	await page.raw.locator(BUTTON).first().click();
	await page.raw.waitForFunction((wrap) => document.querySelector(`${wrap}:not(.is-closed)`)?.getAnimations().length === 0, WRAP);
	// What the box measures of itself when it opens is over
	await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};

interface Seen {
	/** Which side of its button the box is at, and how far from it. */
	side: 'over' | 'under';
	gap: number;
	/** How far the arrow is from the middle of its button. */
	arrow: number;
	height: number;
	/** The top of the button in the window. */
	at: number;
}

/**
 * Moves what scrolls (the page, or `holder`) by `step` px at a time, `times` times, and says where the box is after each one: at once, before any script answers
 * to the move, or once the frame of the move is drawn. It ends when the box closes.
 */
const moves = (page: FixturePage, holder: string | null, step: number, times: number, at: 'at once' | 'drawn') =>
	page.raw.evaluate(
		async ({ holder, step, times, now, button, wrap }) => {
			const frame = () => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
			const box = document.querySelector<HTMLElement>(wrap)!;
			const seen: Seen[] = [];
			const styles = new Set<string>();
			for (let move = 0; move < times; move++) {
				if (holder) document.querySelector(holder)!.scrollTop += step;
				else window.scrollBy({ top: step, behavior: 'instant' });
				if (!now) await frame();
				if (box.classList.contains('is-closed')) break;
				const [piece, panel, arrow] = [document.querySelector(button)!, box.querySelector('.t-popover')!, box.querySelector('.t-arrow')!].map((one) => one.getBoundingClientRect());
				const over = panel.top < piece.top;
				seen.push({ side: over ? 'over' : 'under', gap: over ? piece.top - panel.bottom : panel.top - piece.bottom, arrow: (arrow.left + arrow.right - piece.left - piece.right) / 2, height: panel.height, at: piece.top });
				styles.add(box.style.cssText);
				if (now) await frame();
			}
			return { seen, styles: [...styles] };
		},
		{ holder, step, times, now: at === 'at once', button: BUTTON, wrap: WRAP }
	);

/** The box was at `side`, 8 from its button, with its arrow on it and its height, in every place it was seen. */
function still(seen: Seen[], side: string) {
	expect(new Set(seen.map((one) => one.side))).toEqual(new Set([side]));
	for (const one of seen) {
		expect(one.gap).toBeCloseTo(8, 1);
		expect(one.arrow).toBeCloseTo(0, 0);
	}
	expect(new Set(seen.map((one) => Math.round(one.height))).size).toBe(1);
}

describe('a popover while the page scrolls', () => {
	it.each(
		(['page', 'clip'] as const).flatMap((box) => [
			{ box, side: 'bottom', goes: 'under', step: 24, y: '600' },
			{ box, side: 'bottom', goes: 'under', step: -24, y: '600' },
			{ box, side: 'top', goes: 'over', step: 24, y: '600' },
			{ box, side: 'top', goes: 'over', step: -24, y: '600' }
		])
	)('keeps its side ($goes) and goes with its button, moved by the page and not by a script, in a $box that moves $step', async ({ box, side, goes, step, y }) => {
		const page = await start({ box, side, y });
		try {
			await page.scrollTo(300);
			await open(page);
			const { seen, styles } = await moves(page, null, step, 40, 'at once');
			still(seen, goes);
			expect(seen.length).toBeGreaterThan(8);
			expect(styles).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	it('closes when its button leaves the window, and not before', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			const { seen } = await moves(page, null, 16, 60, 'drawn');
			expect(seen.at(-1)!.at).toBeLessThan(0);
			expect(seen.length).toBeLessThan(30);
			expect(await page.raw.textContent('#open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('goes with a button that a bar keeps in the window while the page scrolls', async () => {
		const page = await start({ box: 'clip', y: '20', after: '60' });
		try {
			await page.raw.evaluate(() => {
				const bar = document.getElementById('holds')!;
				bar.style.cssText += ';position:sticky;top:0';
				bar.insertAdjacentHTML('afterend', '<div style="height:2000px"></div>');
			});
			await page.scrollTo(200);
			await open(page);
			const { seen } = await moves(page, null, 24, 12, 'at once');
			still(seen, 'under');
			expect(new Set(seen.map((one) => Math.round(one.at))).size).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('stays open in a part of the page that takes no hand for a moment', async () => {
		const page = await start({ y: '300' });
		try {
			await open(page);
			await page.raw.evaluate(() => (document.querySelector<HTMLElement>('.telar')!.inert = true));
			expect((await moves(page, null, 8, 4, 'drawn')).seen).toHaveLength(4);
		} finally {
			await page.close();
		}
	});

	it('keeps its height when it scrolls inside', async () => {
		const page = await start({ inside: 'tall', box: 'clip', y: '500' });
		try {
			await page.scrollTo(300);
			await open(page);
			still((await moves(page, null, -16, 12, 'at once')).seen, 'under');
		} finally {
			await page.close();
		}
	});
});

describe('a popover in what scrolls on its own', () => {
	it.each([
		{ box: 'plain', holder: '#holds', side: 'bottom', goes: 'under', step: 12 },
		{ box: 'plain', holder: '#holds', side: 'top', goes: 'over', step: -12 },
		{ box: 'sheet', holder: '.t-sheet>.body', side: 'bottom', goes: 'under', step: 12 },
		{ box: 'sheet', holder: '.t-sheet>.body', side: 'bottom', goes: 'under', step: -12 }
	])('keeps its side ($goes) and its distance in a $box that moves $step', async ({ box, holder, side, goes, step }) => {
		const page = await start({ box, side, y: '200', after: '1400' }, { height: box === 'plain' ? 420 : 700 });
		try {
			await page.raw.evaluate((from) => (document.querySelector(from)!.scrollTop = 40), holder);
			await open(page);
			const { seen } = await moves(page, holder, step, 60, 'drawn');
			still(seen, goes);
			expect(seen.length).toBeGreaterThan(2);
		} finally {
			await page.close();
		}
	});
});

/** What an iPhone says of what is seen, in the hands of the test: a keyboard makes it shorter and the window stays, and it moves inside the window. */
const fake = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const seen = window.visualViewport!;
		const now = { height: seen.height, offsetTop: 0, scale: 1 };
		for (const one of ['height', 'offsetTop', 'scale'] as const) Object.defineProperty(seen, one, { get: () => now[one] });
		Object.assign(window, {
			__see: (next: Partial<typeof now>) => {
				Object.assign(now, next);
				for (const event of ['resize', 'scroll']) seen.dispatchEvent(new Event(event));
			}
		});
	});
const see = (page: FixturePage, next: { height?: number; offsetTop?: number; scale?: number }) =>
	page.raw.evaluate((next) => {
		(window as unknown as { __see: (next: object) => void }).__see(next);
		return new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())));
	}, next);

describe('a popover when its room changes', () => {
	const side = (page: FixturePage) => page.raw.evaluate(([button, box]) => (document.querySelector(box)!.getBoundingClientRect().top < document.querySelector(button)!.getBoundingClientRect().top ? 'over' : 'under'), [BUTTON, '.t-popover']);

	it.each(['page', 'clip'])('chooses its side again in a window that gets shorter, on a %s', async (box) => {
		const page = await start({ box, y: '400' });
		try {
			await open(page);
			expect(await side(page)).toBe('under');
			await page.raw.setViewportSize({ width: 390, height: 500 });
			await expect.poll(() => side(page)).toBe('over');
		} finally {
			await page.close();
		}
	});

	it('chooses it again when its content grows', async () => {
		const page = await start({ box: 'clip', y: '540', inside: 'lines' });
		try {
			await open(page);
			expect(await side(page)).toBe('under');
			await page.raw.evaluate(() => (window as unknown as { __lines: (count: number) => void }).__lines(8));
			await expect.poll(() => side(page)).toBe('over');
		} finally {
			await page.close();
		}
	});

	it.each(['page', 'clip'])('stays open with its field in sight and in focus when a keyboard takes part of the window, on a %s', async (box) => {
		const page = await start({ box, inside: 'field', zones: '1', y: '440' }, { touch: true });
		try {
			await fake(page);
			await open(page);
			await page.raw.locator('#name').tap();
			await see(page, { height: 380 });
			const field = () => page.rect('#name');
			await expect.poll(async () => (await field()).bottom).toBeLessThanOrEqual(380);
			expect((await field()).top).toBeGreaterThanOrEqual(0);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('name');
			expect(await page.raw.textContent('#open')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('stays as it is while two fingers make the page bigger and move what is seen of it', async () => {
		const page = await start({ box: 'clip', y: '600' }, { touch: true });
		try {
			await fake(page);
			await page.scrollTo(300);
			await open(page);
			// Partly out of the window: another choice would take it to the other side
			await page.scrollTo(60);
			const style = () => page.attribute(WRAP, 'style');
			const before = await style();
			for (const scale of [1.005, 1.3, 2]) {
				await see(page, { scale, height: 700 / scale, offsetTop: 700 - 700 / scale });
				expect(await style()).toBe(before);
			}
		} finally {
			await page.close();
		}
	});
});
