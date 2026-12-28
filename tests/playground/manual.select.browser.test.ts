import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes: [string, { width: number; height: number; touch?: boolean }][] = [
	['a phone', { width: 390, height: 844, touch: true }],
	['a computer', { width: 1280, height: 800 }]
];

describe('the page of Select in the manual', () => {
	const demo = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);

	it.each(sizes)('lets a person try it with its controls on %s, each one changing the piece', async (_, size) => {
		const page = await openManual('components/select', size);
		try {
			const box = demo(page, 'select');
			const piece = box.locator('[data-try]');
			const pick = piece.locator('select');
			const set = (name: string, label: string) => box.getByRole('combobox', { name, exact: true }).selectOption({ label });
			const turn = (name: string) => box.getByRole('switch', { name }).click();
			await expect.poll(() => piece.locator('.t-field').count()).toBe(1);

			await turn('Segunda línea');
			await expect.poll(() => pick.locator('option small').count()).toBeGreaterThan(0);
			await turn('Grupos');
			await expect.poll(() => pick.locator('optgroup').count()).toBe(2);
			await turn('Una deshabilitada');
			await expect.poll(() => pick.locator('option:disabled:not([hidden])').count()).toBe(1);
			await turn('Opcional');
			await expect.poll(() => piece.locator('.t-label-opt').count()).toBe(1);
			await set('Ícono', 'Propio');
			await expect.poll(() => piece.locator('.t-select-sign').count()).toBe(1);
			await set('Respuesta', 'Error');
			await expect.poll(() => piece.locator('.t-help--error').count()).toBe(1);

			await set('Forma', 'Suelta');
			await expect.poll(() => piece.locator('.t-select--compact').count()).toBe(1);
			expect(await piece.locator('.t-field').count()).toBe(0);
			expect(await pick.getAttribute('aria-invalid')).toBe('true');
			await set('La lista', 'Al centro');
			await expect.poll(() => piece.locator('.t-select--center').count()).toBe(1);
			await turn('Desactivado');
			await expect.poll(() => pick.isDisabled()).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says what is missing in its form, and what it sent', async () => {
		const page = await openManual('components/select', sizes[1][1]);
		try {
			const form = demo(page, 'in-a-form');
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Elige cada cuándo.').waitFor();
			await form.locator('select').selectOption({ label: 'Cada semana' });
			await form.getByRole('button', { name: 'Guardar' }).click();
			await form.getByText('Se envió: Cada semana').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps every example inside its box on %s', async (_, size) => {
		const page = await openManual('components/select', size);
		try {
			const out = await page.raw.locator('[data-demo] .t-select').evaluateAll((all) => all.filter((one) => {
				const [piece, box] = [one.getBoundingClientRect(), one.closest('[data-demo]')!.getBoundingClientRect()];
				return piece.left < box.left || piece.right > box.right;
			}).length);
			expect(out).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);
});
