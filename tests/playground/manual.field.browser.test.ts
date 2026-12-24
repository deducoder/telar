import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

/** What is typed in the example of each type and what the field shows when it is left, with what only that type brings: `type` and `inputmode` of the browser, what goes at its start and at its end, and its button. */
const TYPES: [label: string, typed: string, shown: string, brings: string][] = [
	['Nombre', 'Ana', 'Ana', 'text'],
	['Correo', 'ana@ejemplo.com', 'ana@ejemplo.com', 'email'],
	['Sitio web', 'https://ejemplo.com', 'https://ejemplo.com', 'url'],
	['Teléfono', '55 1234 5678', '55 1234 5678', 'tel'],
	['Personas', '12x500', '12,500', 'text numeric'],
	['Monto', '1250.5', '1,250.50', 'text decimal $'],
	['Descuento', '15', '15', 'text numeric %'],
	['Contraseña', 'mural-2026', 'mural-2026', 'password Mostrar'],
	['Buscar', 'mural', 'mural', 'search icon Borrar']
];

describe('the page of Field in the manual', () => {
	it('lets a person try the field with each type', async () => {
		const page = await openManual('components/field', { width: 390, height: 844, touch: true });
		try {
			const demo = page.raw.locator('[data-demo="types"]');
			await demo.locator('.t-field').first().waitFor();
			expect((await demo.locator('.t-label').allTextContents()).map((one) => one.trim())).toEqual(TYPES.map(([label]) => label));
			for (const [label, typed, shown, brings] of TYPES) {
				const field = demo.getByLabel(label, { exact: true });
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
		const page = await openManual('components/field', { width: 390, height: 844, touch: true });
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
			await page.raw.waitForTimeout(1500);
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
