import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = '#city';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations({ subtree: true }).length === 0);

/** Whether the list is still open and, then, where it is, seen from its field and from what the keyboard leaves in view, and how many rows it shows. */
const look = (page: FixturePage) =>
	page.raw.evaluate(() => {
		if (!document.querySelector('.t-menu-wrap:not(.is-closed)') || document.querySelector('#city')!.getAttribute('aria-expanded') !== 'true') return 'closed';
		const { offsetTop, height } = window.visualViewport!;
		const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
		const [panel, input, list] = [box('.t-menu'), box('#city'), box('.t-autocomplete-list')];
		const up = panel.top < input.top;
		return { side: up ? 'over' : 'under', gap: Math.round(up ? input.top - panel.bottom : panel.top - input.bottom), whole: panel.top >= offsetTop && panel.bottom <= offsetTop + height, rows: Math.round((list.height / 44) * 100) / 100 };
	});

type Cut = { height: number; offsetTop?: number; innerHeight?: number };
/** Long enough for a list that closes to be gone. */
const settled = (page: FixturePage) => page.raw.waitForTimeout(400);

/** A phone whose keyboard leaves `height` in view, `offsetTop` down the page: it comes once the list is open, as with the first tap on a field, or it was there before, as with another field. */
async function typing(size: { width: number; height: number }, props: Record<string, string>, cut: Cut, before = false) {
	const page = await openFixture('AutocompleteFixture', { ...size, touch: true, props });
	await page.raw.waitForSelector(field);
	if (before) await page.cutViewport(cut);
	await page.raw.tap(field);
	await shown(page);
	if (!before) await page.cutViewport(cut);
	await settled(page);
	return page;
}

describe('the list of an Autocomplete with the keyboard of a phone', () => {
	it.each([
		['stays under its field where it fits', { width: 390, height: 844 }, '60', { height: 508 }, { side: 'under', rows: 5 }],
		['goes over its field when the keyboard covers it', { width: 390, height: 844 }, '330', { height: 508 }, { side: 'over', rows: 5 }],
		['stays under it with four whole rows', { width: 390, height: 844 }, '160', { height: 508 }, { side: 'under', rows: 4 }],
		['stays under it with three whole rows, also with room for five over it', { width: 390, height: 844 }, '220', { height: 508 }, { side: 'under', rows: 3 }],
		['shows two whole rows where only two fit', { width: 320, height: 568 }, '60', { height: 308 }, { side: 'under', rows: 2 }],
		['counts from where Safari leaves the view', { width: 390, height: 844 }, '560', { height: 508, offsetTop: 300, innerHeight: 508 }, { side: 'over', rows: 5 }],
		['counts to where Safari leaves the view', { width: 390, height: 844 }, '340', { height: 508, offsetTop: 300, innerHeight: 508 }, { side: 'under', rows: 5 }],
		['does not count what Safari leaves over the view', { width: 390, height: 844 }, '360', { height: 308, offsetTop: 300 }, { side: 'under', rows: 2 }]
	])('%s', async (_, size, top, cut, where) => {
		const page = await typing(size, { top }, cut);
		try {
			expect(await look(page)).toEqual({ ...where, gap: 8, whole: true });
		} finally {
			await page.close();
		}
	});

	it.each([
		['under its field where it fits', { width: 390, height: 844 }, '60', { height: 508 }, { side: 'under', rows: 5 }],
		['over its field when only there it fits whole', { width: 390, height: 844 }, '330', { height: 508 }, { side: 'over', rows: 5 }],
		['with four whole rows when five fit at neither side', { width: 390, height: 844 }, '140', { height: 480 }, { side: 'under', rows: 4 }],
		['with two whole rows when no more fit', { width: 320, height: 568 }, '60', { height: 308 }, { side: 'under', rows: 2 }],
		['where Safari leaves the view', { width: 390, height: 844 }, '560', { height: 508, offsetTop: 300, innerHeight: 508 }, { side: 'over', rows: 5 }]
	])('opens %s with the keyboard already there', async (_, size, top, cut, where) => {
		const page = await typing(size, { top }, cut, true);
		try {
			expect(await look(page)).toEqual({ ...where, gap: 8, whole: true });
		} finally {
			await page.close();
		}
	});

	it('opens whole and with whole rows in a sheet with the keyboard already there', async () => {
		const page = await openFixture('SheetAutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector(field);
			await page.settled();
			await page.cutViewport({ height: 508, innerHeight: 508 });
			await page.raw.tap(field);
			await page.raw.waitForTimeout(700);
			expect(await look(page)).toMatchObject({ gap: 8, whole: true, rows: expect.toSatisfy((rows: number) => Number.isInteger(rows) && rows >= 1) });
		} finally {
			await page.close();
		}
	});

	it('does not change sides while a person types, and shows five again when the keyboard goes', async () => {
		const page = await typing({ width: 390, height: 844 }, { top: '330' }, { height: 508 });
		try {
			await page.raw.keyboard.type('com');
			await shown(page);
			expect(await look(page)).toEqual({ side: 'over', gap: 8, whole: true, rows: 1 });
			await page.cutViewport();
			for (let times = 0; times < 3; times++) await page.raw.keyboard.press('Backspace');
			await shown(page);
			expect(await look(page)).toMatchObject({ gap: 8, whole: true, rows: 5 });
		} finally {
			await page.close();
		}
	});

	it('does not take a page that is made bigger with two fingers for a keyboard', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true, props: { top: '100' } });
		try {
			await page.raw.evaluate(() => Object.defineProperty(window.visualViewport!, 'scale', { configurable: true, get: () => 2 }));
			await page.raw.tap(field);
			await shown(page);
			await page.cutViewport({ height: 300 });
			await settled(page);
			expect(await look(page)).toMatchObject({ side: 'under', rows: 5 });
		} finally {
			await page.close();
		}
	});

	it('is whole over the keyboard in a sheet too, and its options move with a finger without moving the sheet', async () => {
		const page = await openFixture('SheetAutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector(field);
			await page.settled();
			await page.raw.tap(field);
			await shown(page);
			await page.cutViewport({ height: 508 });
			await page.raw.waitForTimeout(700);
			expect(await look(page)).toMatchObject({ gap: 8, whole: true, rows: expect.toSatisfy((rows: number) => Number.isInteger(rows) && rows >= 1) });
			const sheet = (await page.rect('.t-sheet')).top;
			const list = await page.rect('.t-autocomplete-list');
			const at = { x: list.left + 60, y: list.top + 20 };
			if (page.engine === 'chromium') {
				await page.swipe({ ...at, y: list.bottom - 10 }, at);
				await expect.poll(() => page.raw.locator('.t-autocomplete-list').evaluate((one) => one.scrollTop > 0 && one.scrollTop % 44)).toBe(0);
			}
			await page.swipe(at, { ...at, y: at.y + 150 });
			await page.settled();
			expect((await page.rect('.t-sheet')).top).toBe(sheet);
			expect(await page.raw.textContent('#closed')).toBe('false');
		} finally {
			await page.close();
		}
	});
});

describe('the side of the list of an Autocomplete near the end of the screen', () => {
	const give = (page: FixturePage, labels: string[]) => page.raw.evaluate((labels) => (window as unknown as { give: (labels: string[]) => void }).give(labels), labels);
	const many = ['Campeche', 'Comitán', 'Guadalajara', 'Mérida', 'Oaxaca', 'Puebla', 'Tepic'];
	/** What moves in the list right after the page draws what it was given, before any frame. */
	const moving = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length);
	const near = async (search: string) => {
		const page = await openFixture('AutocompleteSearchFixture', { width: 390, height: 560, touch: true, props: { top: '300', search } });
		await page.raw.tap(field);
		await shown(page);
		return page;
	};

	it('is where all it could show fits when its options come from a server, and stays there when they come', async () => {
		const page = await near('true');
		try {
			expect(await look(page)).toEqual({ side: 'over', gap: 8, whole: true, rows: 2 });
			await give(page, many);
			await settled(page);
			expect(await look(page)).toEqual({ side: 'over', gap: 8, whole: true, rows: 5 });
		} finally {
			await page.close();
		}
	});

	it('changes at once, with no edge that moves, when the product offers more than what fits where it is', async () => {
		const page = await near('false');
		try {
			expect(await look(page)).toEqual({ side: 'under', gap: 8, whole: true, rows: 2 });
			await give(page, many);
			expect(await moving(page)).toBe(0);
			expect(await look(page)).toEqual({ side: 'over', gap: 8, whole: true, rows: 5 });
		} finally {
			await page.close();
		}
	});
});
