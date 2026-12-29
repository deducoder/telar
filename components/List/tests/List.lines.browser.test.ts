import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const start = (kind: string, theme: 'light' | 'dark' = 'light') => openFixture('ListRowsFixture', { width: 390, height: 700, theme, props: { kind } });
const row = (page: FixturePage, at: number) => page.raw.locator('.t-list-rows>li>:is(.t-dl-row,.t-line)').nth(at);
/** Which rows have their line over them, by their place: the line between two rows is of the one under it. */
const lines = async (page: FixturePage) => {
	await page.settled();
	return page.raw.locator('.t-list-rows>li>:is(.t-dl-row,.t-line)').evaluateAll((all) => all.flatMap((one, at) => (getComputedStyle(one).backgroundImage === 'none' ? [] : [at])));
};
const touches = {
	'is pointed at': async (page: FixturePage, at: number) => row(page, at).hover(),
	'is pressed': async (page: FixturePage, at: number) => {
		await row(page, at).hover();
		await page.raw.mouse.down();
	},
	'has the focus': async (page: FixturePage, at: number) => {
		// WebKit shows the focus that a script gives only after a key
		await page.raw.keyboard.press('Shift');
		await row(page, at).evaluate((one) => (one as HTMLElement).focus());
	}
};
const all = Object.keys(touches) as (keyof typeof touches)[];

describe.each(all)('the row of a List that %s', (how) => {
	it('hides the line over it and the one under it, in the middle of the list', async () => {
		const page = await start('open');
		try {
			expect(await lines(page)).toEqual([1, 2]);
			await touches[how](page, 1);
			expect(await lines(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	// Opens, says, opens, a popover, opens
	it.each([
		[0, 'over one that only says something', [2, 3, 4]],
		[2, 'between one that only says something and a popover', [1, 4]],
		[3, 'that opens a popover', [1, 2]],
		[4, 'under a popover', [1, 2, 3]]
	])('hides its two lines and no other: %i, %s', async (at, _, left) => {
		const page = await start('mixed');
		try {
			expect(await lines(page)).toEqual([1, 2, 3, 4]);
			await touches[how](page, at);
			expect(await lines(page)).toEqual(left);
		} finally {
			await page.close();
		}
	});
});

describe('a popover as a row of a List', () => {
	it('is one more row, as tall as the others and with its value as theirs', async () => {
		const page = await start('mixed');
		try {
			expect(await page.raw.getByRole('list', { name: 'Cuenta' }).getByRole('listitem').count()).toBe(5);
			expect(await page.raw.locator('.t-list-rows>li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height))).toEqual([48, 48, 48, 48, 48]);
			expect(await page.raw.locator('.t-list-rows>:not(li)').count()).toBe(0);
			const letter = ['color', 'fontWeight', 'fontSize'];
			expect(await page.style('.t-popover-row .v', letter)).toEqual(await page.style('.t-list-value', letter));
			const ends = await page.raw.locator('.t-list-rows>li>button').evaluateAll((all) => all.map((one) => [...one.children].slice(-2).map((part) => part.getBoundingClientRect().right)));
			expect(ends[1]).toEqual(ends[0]);
		} finally {
			await page.close();
		}
	});

	it('hides its two lines while it is open, and what is in it is no row of the list', async () => {
		const page = await start('mixed');
		try {
			await row(page, 3).click();
			await page.raw.waitForSelector('.t-popover-wrap:not(.is-closed)');
			await page.raw.mouse.move(1, 1);
			expect(await lines(page)).toEqual([1, 2]);
			expect(await page.raw.locator('.t-popover li').count()).toBe(0);
			expect(await page.raw.locator('.t-popover .t-line').first().evaluate((one) => one.getBoundingClientRect().height)).toBe(44);
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit')('has its border with forced colors', async () => {
		const page = await openFixture('ListRowsFixture', { width: 390, props: { kind: 'mixed' }, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active' }) });
		try {
			expect(await page.raw.locator('.t-list-rows>li>.t-dl-row').evaluateAll((all) => all.map((one) => getComputedStyle(one).borderTopWidth))).toEqual(['0px', '1px', '1px', '1px', '1px']);
		} finally {
			await page.close();
		}
	});
});
