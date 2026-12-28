import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true, reducedMotion: true };
type Page = Awaited<ReturnType<typeof openManual>>;
const stage = async (page: Page, demo: string) => {
	const found = page.raw.locator(`[data-demo="${demo}"] [data-stage]`);
	await found.locator('input, button').first().waitFor();
	return found;
};
const fits = (page: Page) => page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

describe('the pages of Choice, Checkbox and Switch in the manual', () => {
	it('lets a person choose one and several, open the fields of an option, choose of many in a sheet and see its error', async () => {
		const page = await openManual('components/choice', phone);
		try {
			const one = await stage(page, 'one');
			await one.getByText('A domicilio').click();
			expect(await one.getByRole('radio', { name: 'A domicilio' }).isChecked()).toBe(true);
			const several = await stage(page, 'several');
			await several.getByText('Todos', { exact: true }).click();
			expect(await several.locator('input:checked').count()).toBe(4);
			const fields = await stage(page, 'fields');
			await fields.getByText('Transferencia', { exact: true }).click();
			await fields.getByLabel('CLABE').waitFor();
			await expect.poll(() => fields.getByLabel('Número de tarjeta').isVisible()).toBe(false);
			const many = await stage(page, 'more-than-six');
			await many.getByRole('button').click();
			const dialog = page.raw.locator('[role="dialog"]');
			await dialog.getByText('Jalisco').click();
			await dialog.getByText('Colima').click();
			await dialog.getByRole('button', { name: 'Listo' }).click();
			await dialog.waitFor({ state: 'detached' });
			expect(await many.getByRole('button').textContent()).toContain('Colima, Jalisco');
			const error = await stage(page, 'error');
			await error.getByRole('button', { name: 'Continuar' }).click();
			await error.getByText('Elige un tipo de cuenta.').waitFor();
			await error.getByText('Empresa').click();
			await expect.poll(() => error.locator('.t-help--error').count()).toBe(0);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person send Checkbox without its mark, and mark it', async () => {
		const page = await openManual('components/checkbox', phone);
		try {
			const error = await stage(page, 'error');
			await error.getByRole('button', { name: 'Continuar' }).click();
			await error.getByText('Acepta los términos para continuar.').waitFor();
			await error.getByText('Acepto los términos').click();
			await expect.poll(() => error.locator('.t-help--error').count()).toBe(0);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets a person turn Switch on, see it fail and go back, and try again', async () => {
		const page = await openManual('components/switch', phone);
		try {
			const error = await stage(page, 'error');
			const notices = error.getByRole('switch', { name: 'Recibir avisos' });
			await notices.click();
			await error.getByText('No se guardó. Prueba otra vez.').waitFor();
			expect([await notices.isChecked(), await notices.getAttribute('aria-invalid')]).toEqual([false, 'true']);
			await notices.click();
			await expect.poll(async () => [await notices.isChecked(), await notices.getAttribute('aria-invalid')]).toEqual([true, null]);
			expect(await fits(page)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
