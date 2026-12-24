import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** What is under the middle of the field. */
const under = () => {
	const { x, y, width, height } = document.querySelector('.t-affix')!.getBoundingClientRect();
	const at = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
	return `${at.localName} ${at.type}`;
};

describe('DatePicker on a phone', () => {
	it('gives a real touch whole to the field of the device, which keeps the focus, and opens nothing of Telar', async () => {
		const page = await openFixture('DatePickerFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.evaluate(() => {
				const heard: string[] = ((window as unknown as { heard: string[] }).heard = []);
				// Heard last, once everything of the page has had its say
				for (const type of ['pointerdown', 'touchstart', 'touchend', 'click']) {
					window.addEventListener(type, (event) => heard.push(`${type} ${(event.target as HTMLInputElement).type} ${event.defaultPrevented}`));
				}
			});
			await page.raw.tap('.t-affix');
			await page.raw.waitForFunction(() => (window as unknown as { heard: string[] }).heard.some((one) => one.startsWith('click')));
			expect(await page.raw.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual(['pointerdown date false', 'touchstart date false', 'touchend date false', 'click date false']);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLInputElement).type)).toBe('date');
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([
		[390, 844],
		[844, 390]
	])('leaves the touch to the field of the device at %i by %i, and draws no calendar of Telar', async (width, height) => {
		const page = await openFixture('DatePickerFixture', { width, height, touch: true });
		try {
			expect(await page.raw.evaluate(under)).toBe('input date');
			await page.raw.locator('#day').fill('2027-03-05');
			expect(await page.raw.textContent('#value')).toBe('2027-03-05');
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
			expect((await page.rect('#day')).height).toBe(52);
		} finally {
			await page.close();
		}
	});
});
