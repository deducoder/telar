import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openManual>>;
const settled = (page: Page) => page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet,.t-dialog')].every((one) => one.getAnimations().length === 0));

async function open(id: string, width: number): Promise<Page> {
	const page = await openManual('components/sheets', { width, height: 844, touch: width < 1024 });
	page.raw.setDefaultTimeout(8000);
	const demo = page.raw.locator(`[data-demo="${id}"]`);
	await demo.scrollIntoViewIfNeeded();
	await demo.locator('[data-stage] button').first().click();
	return page;
}

describe('the sheets with zones of the manual', () => {
	for (const width of [390, 834, 1280]) {
		it(`lets a person try a task with fields at ${width}: it asks before losing what was typed, and saves it`, async () => {
			const page = await open('sheet-task', width);
			try {
				const task = page.raw.getByRole('dialog', { name: 'Editar elemento' });
				await task.waitFor();
				await settled(page);
				expect(await task.locator('.t-sheet-head').count()).toBe(0);
				const [foot, sheet] = [(await task.locator('.t-sheet-foot').boundingBox())!, (await task.boundingBox())!];
				expect(Math.round(foot.y + foot.height)).toBe(width < 1024 ? 844 : Math.round(sheet.y + sheet.height));
				const name = task.getByLabel('Nombre');
				await name.fill('Elemento nuevo');
				await name.evaluate((node: HTMLElement) => node.blur());
				const question = page.raw.getByRole('alertdialog', { name: '¿Salir sin guardar?' });
				for (const leave of [() => page.raw.keyboard.press('Escape'), () => task.getByRole('button', { name: 'Cerrar' }).click()]) {
					await leave();
					await question.getByRole('button', { name: 'Seguir editando' }).click();
					await question.waitFor({ state: 'detached' });
					expect(await name.inputValue()).toBe('Elemento nuevo');
				}
				await task.getByRole('button', { name: 'Guardar' }).click();
				await task.waitFor({ state: 'detached' });
				await page.raw.locator('[data-demo="sheet-task"]').getByText('Elemento nuevo').waitFor();
			} finally {
				await page.close();
			}
		}, 60000);

		it(`lets a person choose from a list of actions at ${width}, and deleting asks first`, async () => {
			const page = await open('sheet-actions', width);
			try {
				const list = page.raw.getByRole('dialog', { name: 'Acciones de Elemento uno' });
				await list.waitFor();
				await settled(page);
				expect(await list.getByRole('listitem').count()).toBe(2);
				await list.getByRole('button', { name: 'Eliminar' }).click();
				const question = page.raw.getByRole('alertdialog', { name: '¿Eliminar este elemento?' });
				await question.getByRole('button', { name: 'Cancelar' }).click();
				await question.waitFor({ state: 'detached' });
				await list.getByRole('button', { name: 'Compartir' }).click();
				await list.waitFor({ state: 'detached' });
				await page.raw.locator('[data-demo="sheet-actions"]').getByText('Elegiste Compartir.').waitFor();
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('puts Delete last in the content, 24 under what is over it and at full width', async () => {
		for (const id of ['delete', 'delete-disabled']) {
			const page = await open(id, 390);
			try {
				await page.raw.locator('.t-sheet').last().waitFor();
				await settled(page);
				const [group, button] = await page.raw.evaluate(() => {
					const body = [...document.querySelectorAll('.t-sheet[aria-modal] .body')].at(-1)!;
					return [body.querySelector('.t-group')!, body.querySelector('.t-btn--danger')!].map((one) => {
						const { top, bottom, width } = one.getBoundingClientRect();
						return { top, bottom, width };
					});
				});
				expect([Math.round(button.top - group.bottom), Math.round(group.width - button.width)], id).toEqual([24, 0]);
				expect(await page.raw.evaluate(() => [...document.querySelectorAll('.t-sheet[aria-modal] .body')].at(-1)!.lastElementChild!.querySelector('.t-btn--danger') !== null), id).toBe(true);
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('gives the focus back to the field that the server rejected', async () => {
		const page = await open('save-photo-rejected', 390);
		try {
			const sheet = page.raw.getByRole('dialog', { name: 'Platillo' });
			await sheet.waitFor();
			await settled(page);
			await sheet.getByRole('button', { name: 'Guardar' }).click();
			await sheet.getByText('Ya hay un platillo con ese nombre.').waitFor();
			await expect.poll(() => sheet.getByLabel('Nombre').evaluate((node) => node === document.activeElement)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
