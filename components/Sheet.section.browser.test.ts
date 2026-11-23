import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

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
