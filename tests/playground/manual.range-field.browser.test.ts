import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';
import { addressesLead } from './addresses';

afterAll(closeHarness);

const demo = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const boxes = (page: FixturePage, id: string) => demo(page, id).locator('.t-range > div');

describe('the page of RangeField in the manual', () => {
	it('lets a person try each type on a computer, with the calendar and the panel of Telar', async () => {
		const page = await openManual('components/range-field', { width: 1280, height: 900 });
		try {
			await boxes(page, 'in-a-form').nth(1).locator('.t-date').click();
			await demo(page, 'in-a-form').locator('.t-cal').getByText('22', { exact: true }).click();
			await demo(page, 'in-a-form').getByRole('button', { name: 'Guardar' }).click();
			await demo(page, 'in-a-form').getByText('Lo que recibe el producto: 2026-12-14 y 2026-12-22').waitFor();
			const end = boxes(page, 'try-range-field').nth(1).locator('[role="combobox"]');
			await end.fill('14:30');
			await page.raw.keyboard.press('Enter');
			expect(await end.inputValue()).toBe('14:30');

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

	it.each([430, 390, 320])('shows on a phone of %i the calendar and the clock of the device, each with the icon that fits, and which boxes are wrong', async (width) => {
		const page = await openManual('components/range-field', { width, height: 844, touch: true });
		try {
			const fields = await page.raw.locator(':is([data-demo="in-a-form"], [data-demo="with-days"]) .t-range input').evaluateAll((all) =>
				all.map((one) => [one.getAttribute('type'), one.parentElement!.querySelector('.t-ico')!.getClientRects().length, one.getBoundingClientRect().right <= one.closest('.t-range')!.getBoundingClientRect().right + 0.5])
			);
			expect(fields).toEqual([['date', width > 390 ? 1 : 0, true], ['date', width > 390 ? 1 : 0, true], ['time', 1, true], ['time', 1, true]]);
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

	it.each([{ width: 1280 }, { width: 390, touch: true }])('shows each type whole in its example at $width', async ({ width, touch }) => {
		const page = await openManual('components/range-field', { width, height: 900, touch });
		try {
			for (const [type, currency] of [['Hora'], ['Fecha'], ['Cantidad'], ['Número'], ['Monto'], ['Monto', 'Pesos, con su clave'], ['Porcentaje']]) {
				const choose = (name: string, label: string) => demo(page, 'try-range-field').getByLabel(name, { exact: true }).selectOption({ label });
				await choose('Tipo', type);
				if (currency) await choose('Moneda', currency);
				await page.settled();
				const cut = await demo(page, 'try-range-field').locator('.t-range > div').evaluateAll((all) =>
					all.flatMap((box) => {
						const seen = [...box.querySelectorAll<HTMLInputElement>('.t-input, .t-stepper input')].findLast((one) => one.getClientRects().length)!;
						const { font, paddingLeft, paddingRight } = getComputedStyle(seen);
						const pen = document.createElement('canvas').getContext('2d')!;
						pen.font = font;
						const text = seen.type === 'date' ? new Date(`${seen.value}T00:00`).toLocaleDateString('es-MX', { dateStyle: 'medium' }) : seen.value || seen.textContent!.trim();
						return text && pen.measureText(text).width <= seen.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight) ? [] : [text];
					})
				);
				expect(cut, `${type} ${currency ?? ''}`).toEqual([]);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes each address it had to its topic', () =>
		addressesLead('components/range-field', {
			sections: { 'range-field': 'try-it', numbers: 'numbers', quantity: 'quantity', 'error-and-optional': 'error-and-optional', 'with-an-action': 'with-an-action', 'range-field-props': 'props', 'which-one': 'which-one', rules: 'rules' },
			demos: { 'range-field': 'try-it', 'range-field-numbers': '', 'range-field-quantity': '', 'range-field-error': '', 'range-field-overlap': '', 'range-field-remove': '' }
		}), 120000);
});
