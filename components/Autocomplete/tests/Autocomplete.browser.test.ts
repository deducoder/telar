import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = '#city';
const menu = '.t-menu';
const list = '.t-autocomplete-list';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations({ subtree: true }).length === 0);
const gone = (page: FixturePage) => page.raw.waitForSelector('.t-menu-wrap', { state: 'detached' });
const option = (name: string) => `[role="option"]:has-text("${name}")`;

describe('the list of an Autocomplete', () => {
	it.each([
		[390, 844, true],
		[320, 568, true],
		[768, 1024, true],
		[1280, 800, false]
	])('shows five whole rows at %i by %i, 8 from its field and as wide as it, and moves nothing', async (width, height, touch) => {
		const page = await openFixture('AutocompleteFixture', { width, height, touch });
		try {
			await page.raw.waitForSelector(field);
			const before = await page.rect('#after');
			if (touch) await page.raw.tap(field);
			else await page.raw.click(field);
			await shown(page);
			const [box, panel, rows] = [await page.rect(field), await page.rect(menu), await page.rect(list)];
			expect([panel.top - box.bottom, panel.left - box.left, panel.width - box.width, rows.height]).toEqual([8, 0, 0, 220]);
			expect((await page.rect('#after')).top).toBe(before.top);
		} finally {
			await page.close();
		}
	});

	it('goes over its field when it does not fit under it', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 700, touch: true, props: { top: '500' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			const [box, panel, rows] = [await page.rect(field), await page.rect(menu), await page.rect(list)];
			expect([box.top - panel.bottom, rows.height]).toEqual([8, 220]);
		} finally {
			await page.close();
		}
	});

	it('stays as wide as its field when the window changes', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true, props: { wide: '700' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			const wide = async () => [(await page.rect(field)).width, (await page.rect(menu)).width];
			expect(await wide()).toEqual([358, 358]);
			await page.raw.setViewportSize({ width: 700, height: 844 });
			await expect.poll(wide).toEqual([668, 668]);
		} finally {
			await page.close();
		}
	});

	it('chooses with a tap, keeps the focus in the field and leaves the page once it has gone', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap(field);
			await page.raw.keyboard.type('chamula');
			await shown(page);
			await page.raw.tap(option('San Juan Chamula'));
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['San Juan Chamula', 'San Juan Chamula']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
			// The field is still being written in: a tap on it opens the list again
			await page.raw.tap(field);
			await shown(page);
		} finally {
			await page.close();
		}
	});

	it('does not show when the focus arrives with Tab, and goes when the focus leaves', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 1280, height: 800 });
		try {
			await page.raw.focus('#before');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
			expect(await page.raw.locator('.t-menu-wrap').count()).toBe(0);
			await page.raw.click(field);
			await shown(page);
			await page.raw.mouse.click(900, 700);
			await gone(page);
			expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('shows with a press on the name of its field too, and stays there', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap('label[for="city"]');
			await shown(page);
			await page.raw.tap('label[for="city"]');
			await shown(page);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
		} finally {
			await page.close();
		}
	});

	it.each(['sheet', 'panel', 'dialog'])('is whole over the %s that holds its field, and a tap opens it there', async (box) => {
		const page = await openFixture('SheetAutocompleteFixture', box === 'panel' ? { width: 1280, height: 800, props: { box } } : { width: 390, height: 844, touch: true, props: { box } });
		try {
			await page.raw.waitForSelector(field);
			await page.settled();
			if (box === 'panel') await page.raw.click(field);
			else await page.raw.tap(field);
			await shown(page);
			await expect.poll(async () => (await page.rect(menu)).top - (await page.rect(field)).bottom).toBe(8);
			await page.raw.waitForTimeout(400);
			const seen = await page.raw.locator('[role="option"]').evaluateAll((all) => all.slice(0, 5).every((one) => {
				const { left, top, width, height } = one.getBoundingClientRect();
				return one.contains(document.elementFromPoint(left + width / 2, top + height / 2));
			}));
			expect(seen).toBe(true);
			if (box === 'panel') await page.raw.click(option('Comitán'));
			else await page.raw.tap(option('Comitán'));
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#closed')]).toEqual(['Comitán', 'false']);
		} finally {
			await page.close();
		}
	});
});
