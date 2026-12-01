import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const pad = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) => page.style(selector, ['paddingLeft', 'paddingRight']);

describe('range field of times on a 320 px phone', () => {
	it('gives the time of a field without icon the same space on both sides, so the whole time shows', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 600 });
		try {
			for (const label of ['From', 'To']) {
				const { paddingLeft, paddingRight } = await pad(page, `#plain input[aria-label="${label}"]`);
				expect(paddingLeft).toBe('16px');
				expect(paddingRight).toBe('16px');
			}
			if (page.engine === 'chromium') {
				// WebKit keeps slack inside its time value, so scrollWidth says nothing there; the padding above is what it needs
				const cut = await page.raw.locator('#plain input').evaluateAll((all) => all.map((i) => (i as HTMLInputElement).scrollWidth - (i as HTMLInputElement).clientWidth));
				expect(cut).toEqual([0, 0]);
			}
		} finally {
			await page.close();
		}
	});

	it('keeps the space of the icon on a field that has one', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 600 });
		try {
			for (const label of ['From with icon', 'To with icon']) {
				expect((await pad(page, `#icon input[aria-label="${label}"]`)).paddingLeft).toBe('44px');
			}
		} finally {
			await page.close();
		}
	});
});
