import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Dialog in the manual', () => {
	it.each([[1280, 800], [834, 1112]])('lets a person try a task with fields at %s: one that is wrong keeps it open, and right it is saved', async (width, height) => {
		const page = await openManual('components/dialog', { width, height });
		page.raw.setDefaultTimeout(5000);
		try {
			const demo = page.raw.locator('[data-demo="dialog-task"]');
			await demo.locator('[data-stage] button').first().click();
			const task = page.raw.getByRole('dialog', { name: 'Editar elemento' });
			await task.waitFor();
			const name = task.getByLabel('Nombre');
			await name.fill('');
			await task.getByRole('button', { name: 'Guardar' }).click();
			await task.getByText('Escribe un nombre').waitFor();
			await expect.poll(() => name.evaluate((node) => node === document.activeElement)).toBe(true);
			await name.fill('Elemento nuevo');
			await name.press('Enter');
			await task.waitFor({ state: 'detached' });
			await demo.getByText('Elemento nuevo').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	it('says when a dialog goes, when a sheet and when a side panel, and that the product chooses', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 800 });
		try {
			const rows = await page.raw.locator('table').last().locator('tbody tr').evaluateAll((all) => all.map((row) => [...row.children].slice(0, 2).map((cell) => cell.textContent!.trim())));
			expect(rows).toEqual([
				['Una tarea corta con campos, en el teléfono', 'Sheet'],
				['Una tarea corta con campos, en tableta y computadora', 'Dialog'],
				['Confirmar una pérdida o una decisión que no se deshace', 'Dialog'],
				['El detalle de un elemento, en computadora', 'Side panel']
			]);
			const text = await page.raw.locator('main').innerText();
			expect(text).toContain('El producto elige cuál muestra');
		} finally {
			await page.close();
		}
	}, 60000);
});
