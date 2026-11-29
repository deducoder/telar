import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

const boxes = (page: Page) =>
	page.evaluate(() => {
		const rect = (label: string) => {
			const r = (document.querySelector(`.t-sheet[aria-label="${label}"]`) ?? document.body).getBoundingClientRect();
			return { top: Math.round(r.top * 10) / 10, height: Math.round(r.height * 10) / 10, left: Math.round(r.left) };
		};
		return { sheet: rect('Title'), section: rect('Section') };
	});

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));

async function openSection(page: Page, size: 'half' | 'full') {
	await page.raw.click('#open');
	await settle(page);
	if (size === 'full') {
		await page.raw.click('#grow');
		await settle(page);
	}
	await page.raw.click('#open-section');
	await settle(page);
}

for (const size of ['half', 'full'] as const) {
	describe(`a section of a ${size} sheet on a phone`, () => {
		it('takes the same height and place as its sheet', async () => {
			const page = await openFixture('SheetMotionFixture', phone);
			try {
				await openSection(page, size);
				const { sheet, section } = await boxes(page);
				expect(section.top).toBe(sheet.top);
				expect(section.height).toBe(sheet.height);
				expect(section.left).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('leaves the sheet at the height it had when it goes back', async () => {
			const page = await openFixture('SheetMotionFixture', phone);
			try {
				await openSection(page, size);
				const before = (await boxes(page)).sheet;
				await page.raw.getByRole('button', { name: 'Back' }).click();
				await settle(page);
				const after = (await boxes(page)).sheet;
				expect(after.top).toBe(before.top);
				expect(after.height).toBe(before.height);
				expect(after.left).toBe(0);
			} finally {
				await page.close();
			}
		});
	});
}

describe('the check of a section', () => {
	const settled = (page: Page) => page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));
	const saved = (page: Page) => page.evaluate<unknown[]>(`window.__saved`);

	it('is named by the product, goes back to the sheet with what was chosen, and the check of the sheet saves everything', async () => {
		const page = await openFixture('SheetChooseFixture', phone);
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 2);
			await settled(page);
			const section = page.raw.locator('.t-sheet[aria-label="Options"]');
			expect(await section.locator('.t-sheet-head .t-iconbtn--primary').getAttribute('aria-label')).toBe('Done');
			expect(await section.getByRole('button', { name: 'Back' }).count()).toBe(1);
			await section.getByLabel('Two').check();
			await section.getByLabel('Three').check();
			await section.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 1);
			expect(await saved(page)).toEqual([]);
			expect(await page.raw.locator('#summary').textContent()).toBe('Two, Three');
			await page.raw.getByRole('button', { name: 'Save' }).click();
			expect(await saved(page)).toEqual([['Two', 'Three']]);
		} finally {
			await page.close();
		}
	});

	it('tells the product it was pressed, and keeps the sheet open under it', async () => {
		const page = await openFixture('SheetChooseFixture', phone);
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 2);
			await settled(page);
			await page.raw.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 1);
			expect(await page.raw.locator('.t-sheet[aria-label="Item"]').count()).toBe(1);
			expect(await page.evaluate<number>(`window.__done`)).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('goes back to its sheet when the saving that its check started ends, and not before', async () => {
		const page = await openFixture('SheetChooseFixture', { ...phone, props: { slow: true } });
		try {
			await settled(page);
			await page.raw.click('#more');
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 2);
			await settled(page);
			await page.raw.getByRole('button', { name: 'Done' }).click();
			await page.raw.waitForTimeout(200);
			expect(await page.raw.locator('.t-sheet').count()).toBe(2);
			await page.raw.waitForFunction(() => document.querySelectorAll('.t-sheet').length === 1, undefined, { timeout: 3000 });
			expect(await page.raw.locator('.t-sheet[aria-label="Item"]').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});
