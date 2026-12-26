import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

/** The page of Sheets with the sheet of an example, which is drawn open in its box. */
async function open(id: string, width: number) {
	const page = await openManual('components/sheets', { width, height: 844, touch: width < 1024 });
	page.raw.setDefaultTimeout(8000);
	return { page, ...(await openPieceOf(page.raw, id)) };
}

describe('the sheets with zones of the manual', () => {
	for (const width of [390, 834, 1280]) {
		it(`lets a person try a task with fields at ${width}: it asks before losing what was typed, and saves it`, async () => {
			const { page, demo, frame } = await open('sheet-task', width);
			try {
				const task = frame.getByRole('dialog', { name: 'Editar elemento' });
				await task.waitFor();
				expect(await task.locator('.t-sheet-head').count()).toBe(0);
				const [foot, sheet] = [(await task.locator('.t-sheet-foot').boundingBox())!, (await task.boundingBox())!];
				const around = (await demo.locator('iframe').boundingBox())!;
				expect([foot, sheet].map((one) => Math.round(one.y + one.height))).toEqual(Array(2).fill(Math.round(around.y + around.height)));
				const name = task.getByLabel('Nombre');
				await name.fill('Elemento nuevo');
				await name.evaluate((node: HTMLElement) => node.blur());
				const question = frame.getByRole('alertdialog', { name: '¿Salir sin guardar?' });
				for (const leave of [() => page.raw.keyboard.press('Escape'), () => task.getByRole('button', { name: 'Cerrar' }).click()]) {
					await leave();
					await question.getByRole('button', { name: 'Seguir editando' }).click();
					await question.waitFor({ state: 'detached' });
					expect(await name.inputValue()).toBe('Elemento nuevo');
				}
				await task.getByRole('button', { name: 'Guardar' }).click();
				await task.waitFor({ state: 'detached' });
				await frame.locator('[data-drawn]').getByText('Elemento nuevo').waitFor();
			} finally {
				await page.close();
			}
		}, 60000);

		it(`lets a person choose from a list of actions at ${width}, and deleting asks first`, async () => {
			const { page, demo, frame } = await open('sheet-actions', width);
			try {
				const list = frame.getByRole('dialog', { name: 'Acciones de Elemento uno' });
				await list.waitFor();
				expect(await list.getByRole('listitem').count()).toBe(2);
				await list.getByRole('button', { name: 'Eliminar' }).click();
				const question = frame.getByRole('alertdialog', { name: '¿Eliminar este elemento?' });
				await question.getByRole('button', { name: 'Cancelar' }).click();
				await question.waitFor({ state: 'detached' });
				await list.getByRole('button', { name: 'Compartir' }).click();
				await list.waitFor({ state: 'detached' });
				await frame.locator('[data-drawn]').getByText('Elegiste Compartir.').waitFor();
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('puts Delete last in the content, 24 under what is over it and at full width', async () => {
		for (const id of ['delete', 'delete-disabled']) {
			const { page, frame } = await open(id, 390);
			try {
				await frame.locator('.t-sheet').last().waitFor();
				const [group, button] = await frame.evaluate(() => {
					const body = [...document.querySelectorAll('.t-sheet[aria-modal] .body')].at(-1)!;
					return [body.querySelector('.t-group')!, body.querySelector('.t-btn--danger')!].map((one) => {
						const { top, bottom, width } = one.getBoundingClientRect();
						return { top, bottom, width };
					});
				});
				expect([Math.round(button.top - group.bottom), Math.round(group.width - button.width)], id).toEqual([24, 0]);
				expect(await frame.evaluate(() => [...document.querySelectorAll('.t-sheet[aria-modal] .body')].at(-1)!.lastElementChild!.querySelector('.t-btn--danger') !== null), id).toBe(true);
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('gives the focus back to the field that the server rejected', async () => {
		const { page, frame } = await open('save-photo-rejected', 390);
		try {
			const sheet = frame.getByRole('dialog', { name: 'Platillo' });
			await sheet.waitFor();
			// It is drawn rejected already; sent again, the server rejects it again
			await sheet.getByText('Ya hay un platillo con ese nombre.').waitFor();
			await sheet.getByRole('button', { name: 'Guardar' }).click();
			await sheet.locator('.is-busy').waitFor();
			await sheet.locator('.is-busy').waitFor({ state: 'detached' });
			await sheet.getByText('Ya hay un platillo con ese nombre.').waitFor();
			await expect.poll(() => sheet.getByLabel('Nombre').evaluate((node) => node === document.activeElement)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
