import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { countLongTimers, longTimersOver } from './drawn';

afterAll(closeHarness);

/** What is typed in the example of each type and what the field shows when it is left, with what only that type brings: `type` and `inputmode` of the browser, what goes at its start and at its end, and its button. */
const TYPES: [type: string, label: string, typed: string, shown: string, brings: string][] = [
	['Texto', 'Dirección', 'Ana', 'Ana', 'text'],
	['Correo', 'Correo', 'ana@ejemplo.com', 'ana@ejemplo.com', 'email'],
	['Sitio web', 'Sitio web', 'https://ejemplo.com', 'https://ejemplo.com', 'url'],
	['Teléfono', 'Teléfono', '55 1234 5678', '55 1234 5678', 'tel'],
	['Número', 'Superficie', '12x500', '12,500', 'text numeric'],
	['Monto', 'Presupuesto', '1250.5', '1,250.50', 'text decimal $'],
	['Porcentaje', 'Avance', '15', '15', 'text numeric %'],
	['Contraseña', 'Contraseña nueva', 'mural-2026', 'mural-2026', 'password Mostrar'],
	['Búsqueda', 'Buscar', 'mural', 'mural', 'search icon Borrar']
];

describe('the page of Field in the manual', () => {
	it('lets a person try the field with each type', async () => {
		const page = await openManual('components/field', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="try-field"]');
			const stage = demo.locator('[data-stage]');
			const pick = demo.getByRole('combobox', { name: 'Tipo' });
			expect(await pick.locator('option').allTextContents()).toEqual(TYPES.map(([type]) => type));
			// Nothing under it moves from one type to another
			const heights = new Set<number>();
			for (const [type, label, typed, shown, brings] of TYPES) {
				await pick.selectOption({ label: type });
				const field = stage.getByLabel(label, { exact: true });
				await field.waitFor();
				heights.add(await stage.evaluate((one) => Math.round(one.getBoundingClientRect().height)));
				const has = await field.evaluate((input: HTMLInputElement) => {
					const around = input.parentElement!;
					const text = (selector: string) => around.querySelector(selector)?.textContent;
					return [input.type, input.inputMode, text('.pre'), around.querySelector(':scope > .t-ico') && 'icon', text('.suf'), around.querySelector('button')?.getAttribute('aria-label')].filter(Boolean).join(' ');
				});
				expect(has, label).toBe(brings);
				await field.click();
				await field.fill('');
				await page.raw.keyboard.type(typed);
				await field.blur();
				expect(await field.inputValue(), label).toBe(shown);
			}
			expect(heights.size).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);

	it('checks a code as a product does: what is wrong, the wait and what it found, each in the place of the help', async () => {
		const page = await openManual('components/field', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="answers"]');
			const field = demo.getByLabel('Código de descuento');
			const says = demo.locator('[role="status"]').first();
			await field.fill('NADA');
			await demo.getByRole('button', { name: 'Revisar' }).click();
			await demo.getByText('Revisando el código…').waitFor();
			await demo.getByText('Ese código no existe.').waitFor();
			expect(await says.locator('.t-help').count()).toBe(1);
			await field.fill('MURAL-27');
			await demo.getByRole('button', { name: 'Revisar' }).click();
			await demo.locator('.t-help--success').waitFor();
			await field.press('End');
			await page.raw.keyboard.type('8');
			expect(await demo.locator('.t-help--success').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says nothing about a code that is still being written, and says again that one is right once it is checked again', async () => {
		const page = await openManual('components/field', { width: 390, height: 844, touch: true, prepare: countLongTimers(2000) });
		try {
			const demo = page.raw.locator('[data-demo="answers"]');
			const field = demo.getByLabel('Código de descuento');
			const check = demo.getByRole('button', { name: 'Revisar' });
			await field.fill('NADA');
			await check.click();
			await demo.getByText('Revisando el código…').waitFor();
			await field.press('End');
			await page.raw.keyboard.type('8');
			// The example answers after 1200
			await longTimersOver(page);
			expect(await demo.locator('.t-help--error').count()).toBe(0);
			await field.fill('MURAL-27');
			for (const again of [false, true]) {
				if (again) {
					await field.press('End');
					await page.raw.keyboard.press('Backspace');
					await page.raw.keyboard.type('7');
					expect(await demo.locator('.t-help--success').count()).toBe(0);
				}
				await check.click();
				await demo.locator('.t-help--success').waitFor();
			}
		} finally {
			await page.close();
		}
	}, 60000);
});
