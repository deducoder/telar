import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const demo = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const boxes = (page: FixturePage, id: string) => demo(page, id).locator('.t-range > div');

describe('the page of RangeField in the manual', () => {
	it('lets a person try each type on a computer, with the calendar and the panel of Telar', async () => {
		const page = await openManual('components/range-field', { width: 1280, height: 900 });
		try {
			await boxes(page, 'range-field').nth(1).locator('.t-date').click();
			await demo(page, 'range-field').locator('.t-cal').getByText('22', { exact: true }).click();
			await demo(page, 'range-field').getByText('2026-12-14 y 2026-12-22').waitFor();
			await boxes(page, 'range-field').nth(3).locator('[role="combobox"]').fill('14:30');
			await page.raw.keyboard.press('Enter');
			await demo(page, 'range-field').getByText('09:00 y 14:30').waitFor();

			for (const [at, written, seen] of [[1, '15000', '15,000'], [3, '1200', '1,200.00'], [5, '30', '30']] as const) {
				const field = boxes(page, 'range-field-numbers').nth(at).locator('input').first();
				await field.fill(written);
				await field.blur();
				expect(await field.inputValue()).toBe(seen);
			}
			const quantity = boxes(page, 'range-field-quantity');
			await quantity.nth(0).getByLabel('Más').click();
			expect(await quantity.nth(0).locator('input').inputValue()).toBe('3');
			await quantity.nth(0).locator('input').fill('9');
			await quantity.nth(0).locator('input').blur();
			await demo(page, 'range-field-quantity').getByText('El mínimo no puede pasar del máximo.').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([390, 320])('shows on a phone of %i the calendar and the clock of the device, each with the icon that fits, and which boxes are wrong', async (width) => {
		const page = await openManual('components/range-field', { width, height: 844, touch: true });
		try {
			const fields = await demo(page, 'range-field').locator('.t-range input').evaluateAll((all) =>
				all.map((one) => [one.getAttribute('type'), one.parentElement!.querySelector('.t-ico')!.getClientRects().length, one.getBoundingClientRect().right <= one.closest('.t-range')!.getBoundingClientRect().right + 0.5])
			);
			expect(fields).toEqual([['date', width > 320 ? 1 : 0, true], ['date', width > 320 ? 1 : 0, true], ['time', 1, true], ['time', 1, true]]);
			const wrong = await demo(page, 'range-field-error').locator('.t-range').evaluateAll((all) => all.map((one) => [...one.querySelectorAll('input')].map((input) => input.classList.contains('is-error'))));
			expect(wrong).toEqual([[true, true], [false, true], [false, false], [false, false]]);
			// The last one cannot be changed: a touch opens nothing and nothing of it takes the focus
			const off = demo(page, 'range-field-error').locator('.t-range').last();
			expect(await off.locator('input').evaluateAll((all) => all.map((one) => (one as HTMLInputElement).disabled))).toEqual([true, true]);
			await off.locator('.t-affix').first().tap({ force: true });
			expect(await off.evaluate((one) => one.contains(document.activeElement))).toBe(false);
			const text = await page.raw.locator('#manual-content, main').first().textContent();
			for (const said of ['320', 'No hay DateField', 'solo marca un fin antes del inicio', 'la valida él']) expect(text).toContain(said);
		} finally {
			await page.close();
		}
	}, 60000);
});
