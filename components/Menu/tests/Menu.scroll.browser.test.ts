import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, still, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';
import { PANEL, drag, frames, inWindow, isOpen, middle, nearTurn, open, put, scrolled, sides, trail, wheel, type Opened } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const opener = 'button[aria-label="More"]';
const BODY = '.t-sheet>.body';
const places = [
	{ name: 'the page', props: { css: 'overflow:visible', side: 'right' }, holder: null, from: 60, at: { x: 5, y: 500 } },
	{ name: 'a box of the product', props: { before: '400', after: '900', side: 'right' }, holder: '#zone', from: 300, at: { x: 60, y: 480 } },
	{ name: 'a sheet', props: { box: 'sheet', before: '700', after: '900', side: 'right' }, holder: BODY, from: 620, at: { x: 40, y: 690 } }
];

async function start({ props, holder, from }: { props: Record<string, string>; holder: string | null; from: number }, options: OpenOptions = {}): Promise<[FixturePage, Opened]> {
	const page = await openFixture('MenuBoxFixture', { width: 390, height: 700, props, ...options });
	await page.raw.waitForSelector(opener);
	if (holder === BODY) await still(page.raw, '.t-sheet');
	await put(page, holder, from);
	return [page, { opener, panel: PANEL, holder }];
}
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'));
const chosen = (page: FixturePage) => page.raw.textContent('#chosen');

describe('an open menu when a person scrolls', () => {
	it.each(places)('closes at its side, with nothing chosen, the focus in its button and no jump: the wheel over $name', async (place) => {
		const [page, one] = await start(place);
		try {
			await open(page, one);
			const seen = await sides(page, one);
			await wheel(page, 40, place.at);
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => focused(page)).toBe('More');
			await page.settled();
			expect([await scrolled(page, place.holder), (await seen()).length, await chosen(page)]).toEqual([place.from + 40, 1, '']);
		} finally {
			await page.close();
		}
	});

	// The focus goes back to its button, and the browser brings into sight what takes it
	it.each([places[0], places[2]])('leaves $name where the wheel takes it, with its button already out of the window', async (place) => {
		const [page, one] = await start({ ...place, props: { ...place.props, after: '1400' } });
		try {
			await open(page, one);
			const seen = await trail(page, place.holder);
			await wheel(page, 500, place.at);
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => focused(page)).toBe('More');
			await expect.poll(() => scrolled(page, place.holder)).toBe(place.from + 500);
			await page.settled();
			const all = await seen();
			expect([await inWindow(page, one), all.at(-1)]).toEqual([false, place.from + 500]);
			expect(all).toEqual(all.toSorted((a, b) => a - b));
		} finally {
			await page.close();
		}
	});

	it.each(places.slice(1))('does not change sides before it closes, however little the first move is: $name', async (place) => {
		const [page, one] = await start(place);
		try {
			await open(page, one);
			await nearTurn(page, one);
			const seen = await sides(page, one);
			const from = await scrolled(page, place.holder);
			await wheel(page, -3, place.at);
			await expect.poll(() => scrolled(page, place.holder)).toBe(from - 3);
			await frames(page);
			expect([await isOpen(page), await seen()]).toEqual([true, ['under']]);
			await wheel(page, -40, place.at);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await seen()).toEqual(['under']);
		} finally {
			await page.close();
		}
	});

	it('closes with the wheel over the menu, which has nothing to scroll', async () => {
		const [page, one] = await start(places[0]);
		try {
			await open(page, one);
			await wheel(page, 40, await middle(page, PANEL));
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await chosen(page)).toBe('');
		} finally {
			await page.close();
		}
	});

	it('closes with Page Down, which it leaves to the page, and not with the arrows, which are its own', async () => {
		const [page, one] = await start({ ...places[0], from: 0 }, { height: 900 });
		try {
			await open(page, one);
			await page.raw.keyboard.press('ArrowDown');
			await page.raw.keyboard.press('End');
			await frames(page);
			expect([await isOpen(page), await scrolled(page, null)]).toEqual([true, 0]);
			await page.raw.keyboard.press('PageDown');
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => focused(page)).toBe('More');
			expect(await scrolled(page, null)).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('stays while its own options scroll, also at their end', async () => {
		const [page, one] = await start({ props: { box: 'sheet', after: '900', count: '12' }, holder: BODY, from: 0 }, { height: 320 });
		try {
			await open(page, one);
			const menu = `${PANEL}>.t-menu`;
			const at = await middle(page, menu);
			const left = () => page.raw.$eval(menu, (one) => one.scrollHeight - one.clientHeight - one.scrollTop);
			expect(await left()).toBeGreaterThan(100);
			await wheel(page, 5000, at);
			await expect.poll(left).toBeLessThan(1);
			await wheel(page, 400, at);
			await frames(page);
			expect([await isOpen(page), await scrolled(page, BODY)]).toEqual([true, 0]);
			// The same turn of the wheel over the sheet does close it
			await wheel(page, 40, { x: 380, y: 300 });
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	// WebKit of Playwright scrolls with no finger
	it.runIf(nativeTouch()).each(['its button', 'one of its options'])('closes with a finger that starts on %s and moves the page, and chooses nothing', async (on) => {
		const [page, one] = await start(places[0], { touch: true });
		try {
			await open(page, one);
			const seen = await sides(page, one);
			await drag(page, await middle(page, on === 'its button' ? opener : `${PANEL} [role="menuitem"]`), -60);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await scrolled(page, null)).toBeGreaterThan(80);
			expect([(await seen()).length, await chosen(page), await focused(page)]).toEqual([1, '', 'More']);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('closes with a finger that scrolls the sheet from its button, and not with one that drags the sheet', async () => {
		const [page, one] = await start(places[2], { touch: true });
		try {
			await open(page, one);
			await drag(page, await middle(page, opener), -60);
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await scrolled(page, BODY)).toBeGreaterThan(640);
			await put(page, BODY, 0);
			await page.raw.evaluate(() => void (document.querySelector<HTMLElement>('.t-sheet>.body>div')!.style.height = '20px'));
			await open(page, one);
			const top = (await page.rect('.t-sheet')).top;
			const from = await middle(page, opener);
			const finger = await page.finger();
			await finger.down(from);
			for (const by of [10, 20, 30, 40]) {
				await finger.move({ x: from.x, y: from.y + by });
				await frames(page);
			}
			expect((await page.rect('.t-sheet')).top).toBeGreaterThan(top + 10);
			expect(await isOpen(page)).toBe(true);
			await finger.move(from);
			await finger.up();
		} finally {
			await page.close();
		}
	});
});
