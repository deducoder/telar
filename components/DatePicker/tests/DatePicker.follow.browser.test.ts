import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = async (page: FixturePage) => {
	await page.raw.click('button#day');
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations().length === 0);
};
/** Two frames: one to see that the field moved and one to draw the calendar next to it. */
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const between = async (page: FixturePage) => {
	const [field, calendar] = [await page.rect('button#day'), await page.rect('.t-cal')];
	return { over: field.top - calendar.bottom, under: calendar.top - field.bottom, left: calendar.left - field.left, field, calendar };
};

/** A sheet that starts with a day and has much more under it. */
async function long(): Promise<FixturePage> {
	const page = await openFixture('SheetDateFixture', { width: 1280, height: 800, props: { lines: '0' } });
	await page.raw.waitForSelector('button#day');
	await page.raw.evaluate(() => {
		const more = document.createElement('div');
		more.style.cssText = 'flex:none;height:1200px';
		document.querySelector('.t-sheet .body')!.append(more);
	});
	await still(page.raw, '.t-sheet');
	return page;
}
const scroll = (page: FixturePage, to: number) => page.raw.evaluate((to) => void (document.querySelector('.t-sheet .body')!.scrollTop = to), to);

describe('an open calendar over the box of its DatePicker', () => {
	it('goes with its field when the sheet scrolls', async () => {
		const page = await long();
		try {
			await open(page);
			const before = await between(page);
			await scroll(page, 20);
			await frames(page);
			const after = await between(page);
			expect(before.field.top - after.field.top).toBe(20);
			expect([after.under, after.left]).toEqual([8, 0]);
		} finally {
			await page.close();
		}
	});

	it('closes when its field is no longer in sight, and leaves the sheet where it was scrolled', async () => {
		const page = await long();
		try {
			await open(page);
			await scroll(page, 400);
			await page.raw.waitForSelector('button#day[aria-expanded="false"]', { timeout: 2000 });
			await page.raw.waitForFunction(() => !document.querySelector('.t-cal'));
			expect(await page.raw.evaluate(() => [document.activeElement!.id, document.querySelector('.t-sheet .body')!.scrollTop])).toEqual(['day', 400]);
		} finally {
			await page.close();
		}
	});

	it('stays next to its field when the window changes and moves the sheet', async () => {
		const page = await openFixture('SheetDateFixture', { width: 1280, height: 800, props: { lines: '0' } });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await open(page);
			await page.raw.setViewportSize({ width: 1100, height: 1000 });
			await page.raw.waitForFunction(() => Math.round(document.querySelector('.t-sheet')!.getBoundingClientRect().left) === 270);
			await frames(page);
			const after = await between(page);
			expect(after.over).toBeCloseTo(8, 1);
			expect(after.left).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('goes to the other side only when the window leaves it no room to be whole', async () => {
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 1400 });
		try {
			await page.raw.waitForSelector('button#day');
			await open(page);
			expect((await between(page)).under).toBeCloseTo(8, 1);
			// There is more room over its field now, but it is still whole under it
			await page.raw.setViewportSize({ width: 1280, height: 1250 });
			await page.raw.waitForTimeout(200);
			expect((await between(page)).under).toBeCloseTo(8, 1);
			await page.raw.setViewportSize({ width: 1280, height: 900 });
			await page.raw.waitForTimeout(200);
			const after = await between(page);
			expect(after.over).toBeCloseTo(8, 1);
			expect([after.calendar.top >= 16, after.calendar.bottom <= 884]).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});
});
