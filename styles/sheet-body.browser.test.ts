import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;

describe('scrolling body of a sheet', () => {
	it.each(['SheetFixture', 'SheetFormFixture'])('%s: its edge is the sheet edge and the 16 margin is inside it', async (fixture) => {
		const page = await openFixture(fixture, phone);
		try {
			const sheet = await page.rect('.t-sheet');
			const body = await page.rect('.t-sheet .body');
			expect(body.left).toBeCloseTo(sheet.left, 0);
			expect(body.right).toBeCloseTo(sheet.right, 0);
			const padding = await page.style('.t-sheet .body', ['paddingLeft', 'paddingRight']);
			expect(padding).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
		} finally {
			await page.close();
		}
	});

	it('keeps the fields at their width and 16 from the edge, with room for a 2 px outline inside the scrolling box', async () => {
		const page = await openFixture('SheetFormFixture', phone);
		try {
			const sheet = await page.rect('.t-sheet');
			const body = await page.rect('.t-sheet .body');
			const field = await page.rect('#name');
			expect(field.left).toBeCloseTo(sheet.left + 16, 0);
			expect(field.right).toBeCloseTo(sheet.right - 16, 0);
			expect(field.width).toBeCloseTo(sheet.width - 32, 0);
			expect(body.right - (field.right + 2)).toBeGreaterThanOrEqual(0);
			expect(field.left - 2 - body.left).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});

	it.each(['SheetFixture', 'SheetFormFixture'])('%s: leaves room above its first piece for a focus outline, which reaches 3.5 out, and keeps it 16 under the head', async (fixture) => {
		const page = await openFixture(fixture, phone);
		try {
			const body = await page.rect('.t-sheet .body');
			const head = await page.rect('.t-sheet .t-sheet-head');
			const first = await page.raw.evaluate(() => document.querySelector('.t-sheet .body')!.firstElementChild!.getBoundingClientRect().top);
			expect(first - 3.5 - body.top).toBeGreaterThanOrEqual(0);
			expect(first - head.bottom).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});

	it('keeps a piece stuck to the top of the body at its very top edge, with nothing showing above it, once the body scrolls', async () => {
		const page = await openFixture('SheetFormFixture', phone);
		try {
			const gap = await page.raw.evaluate(async () => {
				const body = document.querySelector('.t-sheet .body') as HTMLElement;
				const stuck = document.createElement('div');
				stuck.style.cssText = 'position:sticky;top:0;height:20px;flex:none';
				const tall = document.createElement('div');
				tall.style.cssText = 'height:2000px;flex:none';
				body.prepend(stuck);
				body.append(tall);
				body.scrollTop = 200;
				await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
				return stuck.getBoundingClientRect().top - body.getBoundingClientRect().top;
			});
			expect(gap).toBeCloseTo(0, 0);
		} finally {
			await page.close();
		}
	});

	it('brings nothing into view in the room its body leaves at the end for what the screen hides of a sheet that moves', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const room = await page.raw.evaluate(() => {
				const sheet = document.querySelector('.t-sheet.t-sheet--stage') as HTMLElement;
				sheet.style.setProperty('--sheet-pad', '200px');
				const body = sheet.querySelector('.body') as HTMLElement;
				return [getComputedStyle(body).paddingBottom, getComputedStyle(body).scrollPaddingBottom];
			});
			expect(room).toEqual(['200px', '200px']);
		} finally {
			await page.close();
		}
	});
});
