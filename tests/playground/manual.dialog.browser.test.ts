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

	for (const width of [390, 834, 1280]) {
		it(`lets a person answer a question at ${width}: it is told as an alert, and either answer closes it`, async () => {
			const page = await openManual('components/dialog', { width, height: 800 });
			page.raw.setDefaultTimeout(5000);
			try {
				const button = page.raw.locator('[data-demo="dialog"] [data-stage] button').first();
				for (const answer of ['Cancelar', 'Eliminar']) {
					await button.click();
					const question = page.raw.getByRole('alertdialog', { name: '¿Eliminar este elemento?' });
					await question.waitFor();
					// The safe answer has the focus, and the title is centered by the example
					expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Cancelar');
					expect(await question.locator('h2').evaluate((node) => getComputedStyle(node).textAlign)).toBe('center');
					await question.getByRole('button', { name: answer }).click();
					await question.waitFor({ state: 'detached' });
				}
			} finally {
				await page.close();
			}
		}, 60000);

		it(`lets a person see a wide detail at ${width}, in two columns where they fit, with no foot`, async () => {
			const page = await openManual('components/dialog', { width, height: 800 });
			page.raw.setDefaultTimeout(5000);
			try {
				await page.raw.locator('[data-demo="dialog-detail"] [data-stage] button').first().click();
				const detail = page.raw.getByRole('dialog', { name: 'Elemento uno' });
				await detail.waitFor();
				await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
				expect(Math.round((await detail.boundingBox())!.width)).toBe(Math.min(1024, width - 48));
				expect(await detail.locator('.t-dialog-foot').count()).toBe(0);
				const [text, facts] = [(await detail.locator('section').boundingBox())!, (await detail.locator('aside').boundingBox())!];
				if (width === 390) expect(facts.y).toBeGreaterThanOrEqual(text.y + text.height);
				else expect([facts.y, facts.x > text.x + text.width]).toEqual([text.y, true]);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
				await detail.getByRole('button', { name: 'Cerrar' }).click();
				await detail.waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the long answers of the stacked example inside the dialog at 320', async () => {
		const page = await openManual('components/dialog', { width: 320, height: 800 });
		page.raw.setDefaultTimeout(5000);
		try {
			await page.raw.locator('[data-demo="dialog-stacked"] [data-stage] button').first().click();
			await page.raw.locator('.t-dialog').waitFor();
			await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
			const dialog = await page.rect('.t-dialog');
			const answers = await page.raw.locator('.t-dialog .t-decide>button').all();
			expect(answers).toHaveLength(2);
			for (const one of answers) {
				const box = (await one.boundingBox())!;
				expect([Math.round(box.x - dialog.left), Math.round(dialog.right - box.x - box.width)]).toEqual([24, 24]);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves a title inside an example with the voice of its piece, not the one of the headings of the page', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 800 });
		page.raw.setDefaultTimeout(5000);
		try {
			await page.raw.locator('[data-demo="dialog-detail"] [data-stage] button').first().click();
			await page.raw.locator('.t-dialog').waitFor();
			const voice = (query: string) => page.style(query, ['fontSize', 'marginTop', 'display']);
			expect(await voice('.t-dialog-head h2')).toEqual({ fontSize: '22px', marginTop: '0px', display: 'block' });
			expect(await voice('.t-dialog h3')).toEqual({ fontSize: '16px', marginTop: '0px', display: 'block' });
			expect(await voice('#detail')).toEqual({ fontSize: '30px', marginTop: '64px', display: 'flex' });
		} finally {
			await page.close();
		}
	});

	it('says when a dialog goes, when a sheet and when a side panel, and that the product chooses', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 800 });
		try {
			const rows = await page.raw.locator('table').last().locator('tbody tr').evaluateAll((all) => all.map((row) => [...row.children].slice(0, 2).map((cell) => cell.textContent!.trim())));
			expect(rows).toEqual([
				['Una tarea corta con campos, en el teléfono', 'Sheet'],
				['Una tarea corta con campos, en tableta y computadora', 'Dialog'],
				['Confirmar una pérdida o una decisión que no se deshace', 'Dialog'],
				['El detalle de un elemento, en computadora', 'Side panel'],
				['Un detalle ancho, a varias columnas, en computadora', 'Dialog']
			]);
			const text = await page.raw.locator('main').innerText();
			expect(text).toContain('El producto elige cuál muestra');
		} finally {
			await page.close();
		}
	}, 60000);
});
