import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('hover in a real browser', () => {
	it('paints the hover of a button where there is a mouse', async () => {
		const page = await openFixture('BusyFixture', { theme: 'light' });
		try {
			const rest = (await page.style('#rest', ['backgroundColor'])).backgroundColor;
			const box = await page.rect('#rest');
			await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
			expect((await page.style('#rest', ['backgroundColor'])).backgroundColor).not.toBe(rest);
		} finally {
			await page.close();
		}
	});

	it('leaves the button at rest on a touch screen, where the hover would stay stuck after a tap', async () => {
		const page = await openFixture('BusyFixture', { theme: 'light', touch: true });
		try {
			expect(await page.evaluate(() => matchMedia('(hover:hover)').matches)).toBe(false);
			const rest = (await page.style('#rest', ['backgroundColor'])).backgroundColor;
			const box = await page.rect('#rest');
			await page.raw.mouse.move(box.left + box.width / 2, box.top + box.height / 2);
			expect((await page.style('#rest', ['backgroundColor'])).backgroundColor).toBe(rest);
		} finally {
			await page.close();
		}
	});
});
