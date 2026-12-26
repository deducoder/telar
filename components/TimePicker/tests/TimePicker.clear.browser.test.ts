import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = 'input[role="combobox"]';
const clear = 'button[aria-label="Borrar"]';

describe('an optional TimePicker', () => {
	it('is left empty with a button at its end, which is there only while it has a time', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { optional: 'opcional' } });
		try {
			await page.raw.click(field);
			await page.raw.waitForSelector('.t-menu-wrap:not(.is-closed)');
			const [button, box] = [await page.rect(clear), await page.rect(field)];
			expect([button.width, button.height, box.right - button.right]).toEqual([44, 44, 4]);
			await page.raw.click(clear);
			await page.raw.waitForSelector(clear, { state: 'hidden' });
			await page.raw.waitForFunction(() => !document.querySelector('.t-times'));
			expect([await page.raw.textContent('#value'), await page.raw.inputValue(field), await page.raw.inputValue('input[name="time"]')]).toEqual(['', '', '']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('time');
			// Without it, its text has all the room: «Elige una hora» is whole
			expect(await page.raw.locator(field).evaluate((one) => one.scrollWidth <= one.clientWidth && getComputedStyle(one).paddingRight)).toBe('16px');
		} finally {
			await page.close();
		}
	});

	it('is emptied of what it does not take too', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800, props: { optional: 'opcional', value: '' } });
		try {
			await page.raw.waitForSelector(field);
			await page.raw.waitForSelector(clear, { state: 'hidden' });
			await page.raw.locator(field).fill('x');
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.textContent('[role="status"]')).toContain('Escribe una hora');
			await page.raw.click(clear);
			expect([await page.raw.textContent('[role="status"]'), await page.raw.inputValue(field)]).toEqual(['', '']);
		} finally {
			await page.close();
		}
	});

	it('is left empty on a phone too, whose field is the one of the device', async () => {
		const page = await openFixture('TimePickerFixture', { width: 390, height: 844, touch: true, props: { optional: 'opcional' } });
		try {
			await page.raw.tap(clear);
			await page.raw.waitForSelector(clear, { state: 'hidden' });
			expect(await page.raw.textContent('#value')).toBe('');
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLInputElement).type)).toBe('time');
		} finally {
			await page.close();
		}
	});

	it('has no button without its word', async () => {
		const page = await openFixture('TimePickerFixture', { width: 1280, height: 800 });
		try {
			await page.raw.waitForSelector(field);
			expect(await page.raw.locator(clear).count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});
