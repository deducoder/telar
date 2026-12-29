import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { PANEL, closesWithTheScroll, drag, fieldIn, frames, inSheet, isOpen, middle, open, put, scrolled, sides, wheel, type FieldPiece } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const city: FieldPiece = { field: 'city', opener: 'input#field', given: 'Comitán' };
closesWithTheScroll(city);

const AWAY = { x: 740, y: 860 };
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.id);

describe('the open list of Autocomplete', () => {
	it('closes with what was typed as it is and nothing chosen, and opens again with the next letter', async () => {
		const [page, one] = await fieldIn(city);
		try {
			await open(page, one);
			await page.raw.keyboard.type('cam');
			await wheel(page, 40, AWAY);
			await expect.poll(() => isOpen(page)).toBe(false);
			await page.settled();
			expect([await page.raw.inputValue('#field'), await page.raw.textContent('#value'), await focused(page), await isOpen(page)]).toEqual(['cam', city.given, 'field', false]);
			await page.raw.keyboard.type('p');
			await expect.poll(() => isOpen(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('stays while it scrolls, also at its end', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 768, height: 900, props: { top: '200' } });
		try {
			await page.raw.addStyleTag({ content: 'body{padding-bottom:1500px}' });
			await open(page, { opener: '#city', panel: PANEL, holder: null });
			const list = '.t-autocomplete-list';
			const at = await middle(page, list);
			const left = () => page.raw.$eval(list, (one) => one.scrollHeight - one.clientHeight - one.scrollTop);
			expect(await left()).toBeGreaterThan(100);
			await wheel(page, 3000, at);
			await expect.poll(left).toBeLessThan(1);
			await wheel(page, 400, at);
			await frames(page);
			expect([await isOpen(page), await scrolled(page, null)]).toEqual([true, 0]);
			await wheel(page, 40, AWAY);
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	// WebKit leaves the page still with this key in a field
	it.runIf(nativeTouch())('closes with Page Down, which scrolls the page from its field', async () => {
		const [page, one] = await fieldIn(city);
		try {
			await open(page, one);
			const from = await scrolled(page, null);
			await page.raw.keyboard.press('PageDown');
			await expect.poll(() => scrolled(page, null)).toBeGreaterThan(from);
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'the page', at: fieldIn },
		{ name: 'a sheet', at: inSheet }
	])('stays when the keyboard of a phone comes up or goes away and moves $name, while somebody types', async ({ at }) => {
		const [page, one] = await at(city);
		try {
			await open(page, one);
			const from = await scrolled(page, one.holder);
			for (const [letter, cut, by] of [['c', { height: 640 }, 60], ['a', undefined, 0]] as const) {
				await page.raw.keyboard.type(letter);
				await page.cutViewport(cut);
				// The browser brings the field into sight on its own
				await put(page, one.holder, from + by);
				await page.settled();
				expect([await isOpen(page), await focused(page)]).toEqual([true, 'field']);
			}
			expect(await page.raw.inputValue('#field')).toBe('ca');
			await wheel(page, 40, AWAY);
			await expect.poll(() => isOpen(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('closes when a person moves what is seen over the keyboard, and not when the phone does', async () => {
		const [page, one] = await fieldIn(city);
		try {
			await open(page, one);
			await page.cutViewport({ height: 600 });
			await page.cutViewport({ height: 600, offsetTop: 40 });
			await page.settled();
			expect(await isOpen(page)).toBe(true);
			const seen = await sides(page, one);
			// A finger that the browser hears and that moves nothing on its own
			const finger = (type: string, count: number) => page.raw.$eval(one.opener, (field, [type, count]) => void field.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: Array(count).fill({}) })), [type, count] as const);
			await finger('touchstart', 1);
			await finger('touchmove', 1);
			// Safari moves the view and not the page, as far as there is keyboard
			await page.cutViewport({ height: 600, offsetTop: 60 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await finger('touchend', 0);
			expect([(await seen()).length, await focused(page)]).toEqual([1, 'field']);
		} finally {
			await page.close();
		}
	});

	it.each([
		{ name: 'near the top', at: 23, side: 'under' },
		{ name: 'in the middle', at: 150, side: 'under' },
		{ name: 'near the keyboard', at: 238, side: 'over' }
	])('opens next to its field again after a scroll closed it, when Safari says that what is seen starts under the field: $name', async ({ at, side }) => {
		const page = await openFixture('PlacesFixture', { width: 390, height: 664 });
		const one = { opener: '#city', panel: PANEL, holder: null };
		const go = async () => put(page, null, (await scrolled(page, null)) + (await page.rect('#city')).top - at);
		try {
			await page.raw.waitForSelector('#city');
			await go();
			await page.cutViewport({ height: 359 });
			await open(page, one);
			await wheel(page, 40, { x: 200, y: 340 });
			await expect.poll(() => isOpen(page)).toBe(false);
			expect(await focused(page)).toBe('city');
			await page.settled();
			// The finger moved the view 305 over the page, and the browser measures the field from there and says 305 too
			await page.cutViewport({ height: 359, offsetTop: 305 });
			await go();
			await open(page, one);
			const [field, list] = [await page.rect('#city'), await page.rect(PANEL)];
			if (side === 'under') expect(list.top - field.bottom).toBeCloseTo(8, 0);
			else expect(field.top - list.bottom).toBeCloseTo(8, 0);
			expect(list.top).toBeGreaterThanOrEqual(8);
			expect(list.bottom).toBeLessThanOrEqual(359 - 8);
			// It stays there while a person types
			await page.raw.keyboard.type('a');
			await page.settled();
			expect((await page.rect(PANEL)).bottom).toBeLessThanOrEqual(359 - 8);
			expect(await isOpen(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('opens where it is seen when only the lower part of its field is, with the keyboard open', async () => {
		const page = await openFixture('PlacesFixture', { width: 390, height: 664 });
		try {
			await page.raw.waitForSelector('#city');
			await put(page, null, (await scrolled(page, null)) + (await page.rect('#city')).top - 172);
			await page.cutViewport({ height: 359, offsetTop: 200 });
			await page.raw.locator('#city').click({ position: { x: 60, y: 44 } });
			await page.settled();
			const [field, list] = [await page.rect('#city'), await page.rect(PANEL)];
			expect([field.top, Math.round(list.top - field.bottom)]).toEqual([172, 8]);
			expect(list.bottom).toBeLessThanOrEqual(559 - 8);
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('stays with a finger that slides it', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 768, height: 900, touch: true, props: { top: '200' } });
		try {
			await page.raw.addStyleTag({ content: 'body{padding-bottom:1500px}' });
			await open(page, { opener: '#city', panel: PANEL, holder: null });
			await drag(page, await middle(page, '.t-autocomplete-list'), -90);
			await page.settled();
			expect(await page.raw.$eval('.t-autocomplete-list', (one) => one.scrollTop)).toBeGreaterThan(40);
			expect([await isOpen(page), await scrolled(page, null), await page.raw.textContent('#value')]).toEqual([true, 0, '']);
		} finally {
			await page.close();
		}
	});
});
