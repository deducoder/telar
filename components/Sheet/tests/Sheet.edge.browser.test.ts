import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;

/** The sheet at rest: nothing moves it, and a medium one on a phone has settled into the box that ends at the bottom edge. */
const rest = (page: Page) =>
	page.raw.waitForFunction(() => {
		const sheet = document.querySelector<HTMLElement>('.t-sheet');
		if (!sheet || sheet.getAnimations().length) return false;
		return innerWidth >= 1024 || sheet.matches('.t-sheet--full') || sheet.style.transform === 'none';
	});

/** Where the body of the sheet and its last line end, against the bottom of the screen and of the sheet. */
const ends = (page: Page) =>
	page.raw.evaluate(() => {
		const sheet = document.querySelector<HTMLElement>('.t-sheet')!;
		const body = sheet.querySelector<HTMLElement>('.body')!;
		const last = body.lastElementChild!.getBoundingClientRect();
		return {
			screen: window.innerHeight,
			sheet: Math.round(sheet.getBoundingClientRect().bottom),
			body: Math.round(body.getBoundingClientRect().bottom),
			last: Math.round(last.bottom),
			scrolls: body.scrollHeight > body.clientHeight
		};
	});

describe('the content of a sheet at the bottom edge of a phone', () => {
	for (const size of ['half', 'full']) {
		it(`is seen down to the edge of the screen, and ends whole 20 above it (${size})`, async () => {
			const page = await openFixture('SheetFixture', { ...phone, props: { lines: '40', size } });
			try {
				await rest(page);
				const at = await ends(page);
				expect(at.scrolls).toBe(true);
				expect(at.body).toBe(at.screen);
				await page.raw.evaluate(() => {
					const body = document.querySelector('.t-sheet .body')!;
					body.scrollTop = body.scrollHeight;
				});
				const end = await ends(page);
				expect(end.last).toBeLessThanOrEqual(end.screen - 20);
				expect(end.last).toBeGreaterThan(end.screen - 24);
			} finally {
				await page.close();
			}
		});
	}

	it('leaves a sheet whose content fits with nothing to scroll', async () => {
		const page = await openFixture('SheetFixture', { ...phone, props: { lines: '3' } });
		try {
			await rest(page);
			const at = await ends(page);
			expect(at.scrolls).toBe(false);
			expect(at.sheet).toBe(at.screen);
			expect(at.last).toBeLessThanOrEqual(at.screen - 20);
		} finally {
			await page.close();
		}
	});

	it('leaves a sheet on a desktop as it was: its body ends 20 above its rounded edge', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 800, props: { lines: '40' } });
		try {
			await rest(page);
			const at = await ends(page);
			expect(at.body).toBe(at.sheet - 20);
		} finally {
			await page.close();
		}
	});
});
