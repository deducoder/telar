import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

const list = '.t-autocomplete-list';

describe('the list of a field', () => {
	it('is as wide as its field and shows five whole rows of 44, with the rest one scroll away', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const [field, menu, rows] = [await page.rect('#field .t-input'), await page.rect('#field .t-menu'), await page.rect(list)];
			expect([menu.left - field.left, menu.width - field.width, rows.height, menu.height]).toEqual([0, 0, 220, 238]);
			const tall = await page.raw.locator(`${list} > button`).evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
			expect(new Set(tall)).toEqual(new Set([44]));
		} finally {
			await page.close();
		}
	});

	it('stops in a whole row wherever its scroll is left', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const { left, top } = await page.rect(list);
			await page.raw.mouse.move(left + 40, top + 40);
			await page.raw.mouse.wheel(0, 57);
			await page.raw.waitForFunction((list) => document.querySelector(list)!.scrollTop > 0, list);
			await expect.poll(() => page.raw.locator(list).evaluate((one) => one.scrollTop % 44)).toBe(0);
			expect(await page.raw.locator(list).evaluate((one) => one.scrollTop)).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('ends a long name in «…», marks one row at a time and says in grey that there is none', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const long = page.raw.locator(`${list} > button:nth-child(5) > span`);
			expect(await long.evaluate((one) => [getComputedStyle(one).textOverflow, one.scrollWidth > one.clientWidth])).toEqual(['ellipsis', true]);
			const fill = (at: number) => page.raw.locator(`${list} > button:nth-child(${at})`).evaluate((one) => getComputedStyle(one).backgroundColor);
			await page.raw.hover(`${list} > button:nth-child(3)`);
			await page.settled();
			expect(await fill(1)).not.toBe('rgba(0, 0, 0, 0)');
			expect(await fill(3)).toBe('rgba(0, 0, 0, 0)');
			expect(await page.style(`${list} mark`, ['backgroundColor', 'fontWeight'])).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0)', fontWeight: '500' });
			expect((await page.style('.t-autocomplete-none', ['color'])).color).toBe(await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--text-muted)';
				return getComputedStyle(probe).color;
			}));
		} finally {
			await page.close();
		}
	});

	it('says that there is none in the letter and at the place of an option, and in as many lines as it needs', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const letter = ['fontSize', 'lineHeight', 'fontWeight', 'fontFamily'];
			expect(await page.style('#none .t-autocomplete-none', letter)).toEqual(await page.style(`${list} > button:nth-child(2)`, letter));
			const said = await page.raw.evaluate(() =>
				['#none', '#none-long'].map((id) => {
					const menu = document.querySelector(id)!.getBoundingClientRect();
					const range = document.createRange();
					range.selectNodeContents(document.querySelector(`${id} p`)!);
					const lines = [...new Set([...range.getClientRects()].map((one) => Math.round(one.top)))].length;
					const { left, right } = range.getBoundingClientRect();
					return { height: menu.height, start: left - menu.left, inside: right <= menu.right - 20, lines };
				})
			);
			// 9 of the menu and 12 of its own around lines of 22
			for (const one of said) expect(one).toEqual({ height: 2 * 9 + 2 * 12 + 22 * one.lines, start: 21, inside: true, lines: one.lines });
			expect(said.map((one) => one.lines > 2)).toEqual([false, true]);
		} finally {
			await page.close();
		}
	});
});
