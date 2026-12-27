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
		const page = await openFixture('DateBoxFixture', { width: 1280, height: 1400, props: { lines: '24' } });
		try {
			await page.raw.waitForSelector('button#day');
			await open(page);
			expect((await between(page)).under).toBeCloseTo(8, 1);
			// There is more room over its field now, but it is still whole under it
			await page.raw.setViewportSize({ width: 1280, height: 1250 });
			await page.raw.waitForFunction(() => window.innerHeight === 1250);
			await still(page.raw, '.t-cal', 200);
			expect((await between(page)).under).toBeCloseTo(8, 1);
			await page.raw.setViewportSize({ width: 1280, height: 900 });
			await expect.poll(async () => (await between(page)).over, { timeout: 5000 }).toBeCloseTo(8, 1);
			const after = await between(page);
			expect(after.over).toBeCloseTo(8, 1);
			expect([after.calendar.top >= 16, after.calendar.bottom <= 884]).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});
});

describe('a drag that starts on the calendar of a DatePicker in a sheet', () => {
	/** How far the sheet of a tablet went while `selector` was dragged 80 down. */
	const dragged = async (page: FixturePage, selector: string) => {
		const from = await page.rect('.t-sheet');
		const { x, y } = await page.raw.locator(selector).first().evaluate((node) => {
			const box = node.getBoundingClientRect();
			return { x: box.left + 20, y: box.top + 10 };
		});
		await page.raw.mouse.move(x, y);
		await page.raw.mouse.down();
		await page.raw.mouse.move(x, y + 80, { steps: 4 });
		const by = (await page.rect('.t-sheet')).top - from.top;
		// Back where it started, so letting it go asks for nothing
		await page.raw.mouse.move(x, y, { steps: 4 });
		await page.raw.mouse.up();
		return by;
	};

	it('does not move the sheet, which its content still does, with a mouse', async () => {
		const page = await openFixture('SheetDateFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			expect(await dragged(page, '.t-sheet .body p')).toBe(80);
			await still(page.raw, '.t-sheet');
			await open(page);
			expect(await dragged(page, '.t-cal-week')).toBe(0);
			expect(await page.attribute('button#day', 'aria-expanded')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('does not move the sheet with a finger', async () => {
		const page = await openFixture('SheetDateFixture', { width: 768, height: 1024, touch: true });
		try {
			await page.raw.waitForSelector('button#day');
			await still(page.raw, '.t-sheet');
			await open(page);
			const [sheet, week] = [await page.rect('.t-sheet'), await page.rect('.t-cal-week')];
			const [x, y] = [week.left + 20, week.top + 10];
			const finger = await page.finger();
			await finger.down({ x, y });
			for (const by of [10, 40, 80]) await finger.move({ x, y: y + by });
			await frames(page);
			expect((await page.rect('.t-sheet')).top).toBe(sheet.top);
			await finger.move({ x, y });
			await finger.up();
		} finally {
			await page.close();
		}
	});
});
