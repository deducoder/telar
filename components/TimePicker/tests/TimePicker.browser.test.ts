import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** What is under the middle of the field. */
const under = () => {
	const { x, y, width, height } = document.querySelector('.t-affix')!.getBoundingClientRect();
	const at = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
	return `${at.localName} ${at.type}`;
};

describe('TimePicker on a phone', () => {
	it('gives a real touch whole to the field of the device, which keeps the focus, and opens nothing of Telar', async () => {
		const page = await openFixture('TimePickerFixture', { width: 390, height: 844, touch: true });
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
			expect(await page.raw.evaluate(() => (window as unknown as { heard: string[] }).heard)).toEqual(['pointerdown time false', 'touchstart time false', 'touchend time false', 'click time false']);
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLInputElement).type)).toBe('time');
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([
		[390, 844],
		[844, 390]
	])('leaves the touch to the field of the device at %i by %i, and its time is HH:MM', async (width, height) => {
		const page = await openFixture('TimePickerFixture', { width, height, touch: true, props: { cycle: '12' } });
		try {
			expect(await page.raw.evaluate(under)).toBe('input time');
			await page.raw.locator('#time').fill('17:05');
			expect(await page.raw.textContent('#value')).toBe('17:05');
			expect(await page.raw.locator('[role="dialog"]').count()).toBe(0);
			expect((await page.rect('#time')).height).toBe(52);
		} finally {
			await page.close();
		}
	});
});

describe('the box of a TimePicker', () => {
	it.each([
		['328', 176],
		['140', 140]
	])('in a place of %s measures %i', async (wide, measure) => {
		const page = await openFixture('TimePickerFixture', { width: 390, height: 844, touch: true, props: { wide, help: 'Entregamos de lunes a viernes en tu casa.' } });
		try {
			expect((await page.rect('#time')).width).toBe(measure);
			// What it says under it uses the room there is
			expect((await page.rect('.t-field')).width).toBe(Number(wide));
		} finally {
			await page.close();
		}
	});
});
