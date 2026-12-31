import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

describe('the page of Dialog in the manual', () => {
	for (const [name, options] of [['a computer', { width: 1280, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`is tried open with its controls, which change it as it is and its code, and nothing around it moves, on ${name}`, async () => {
			const page = await openManual('components/dialog', options);
			page.raw.setDefaultTimeout(5000);
			try {
				const { demo, frame } = await openPieceOf(page.raw, 'try-dialog');
				const pick = (control: string, label: string) => demo.getByLabel(control, { exact: true }).selectOption({ label });
				const code = () => demo.locator('pre').first().innerText();
				const around = async () => [await page.raw.evaluate(() => scrollY), (await demo.locator('iframe').boundingBox())!.height, (await demo.locator('[data-stage]').boundingBox())!.y];
				const dialog = frame.locator('.t-dialog[aria-modal="true"]');
				// On a phone its code is closed until it is asked for
				if (name === 'a phone') await demo.getByRole('button', { name: 'Ver código' }).click();
				await demo.getByLabel('Para qué', { exact: true }).scrollIntoViewIfNeeded();
				await dialog.evaluate((one) => ((one as unknown as { same: boolean }).same = true));
				const at = await around();
				expect(await dialog.getAttribute('role')).toBe('alertdialog');
				await pick('Para qué', 'Una tarea');
				await dialog.getByLabel('Nombre').waitFor();
				expect(await dialog.getAttribute('role')).toBe('dialog');
				await pick('Ancho', 'Angosto');
				const room = Math.round((await demo.locator('iframe').boundingBox())!.width) - 48;
				await expect.poll(() => dialog.evaluate((one: HTMLElement) => one.offsetWidth)).toBe(Math.min(320, room));
				await demo.getByRole('switch', { name: 'Cabecera' }).click();
				await expect.poll(() => dialog.locator('.t-dialog-head').count()).toBe(0);
				await expect.poll(code).toMatch(/<Dialog[^>]*label="Editar elemento"\s+(\d+\s+)?width=\{320\}\s+(\d+\s+)?bind:open/);
				expect(await code()).toContain('{#snippet footer()}');
				expect(await code()).not.toMatch(/snippet header|alertdialog|inside|\{#if/);
				// The same dialog all along, and the page around it where it was
				expect(await dialog.evaluate((one) => (one as unknown as { same?: boolean }).same)).toBe(true);
				expect(await around()).toEqual(at);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('closes with Escape in its example to try and gives the focus back to its button, unless the product keeps it open', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 900 });
		page.raw.setDefaultTimeout(5000);
		try {
			const { demo, frame } = await openPieceOf(page.raw, 'try-dialog');
			const dialog = frame.locator('.t-dialog[aria-modal="true"]');
			const opener = frame.getByRole('button', { name: 'Abrir diálogo', includeHidden: true });
			await dialog.getByRole('button', { name: 'Cancelar' }).click();
			await dialog.waitFor({ state: 'detached' });
			await opener.click();
			await expect.poll(() => frame.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Cancelar');
			await page.raw.keyboard.press('Escape');
			await dialog.waitFor({ state: 'detached' });
			await expect.poll(() => opener.evaluate((one) => one === document.activeElement)).toBe(true);
			await demo.getByRole('switch', { name: 'Sigue abierto' }).click();
			await expect.poll(() => demo.locator('pre').first().innerText()).toContain('beforeclose={() => false}');
			await opener.click();
			await dialog.getByRole('button', { name: 'Cancelar' }).focus();
			await page.raw.keyboard.press('Escape');
			// One that closes would be on its way out by the next frame
			await frame.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect(await dialog.evaluate((one: HTMLElement) => one.inert)).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says what is missing in the state with an error, already open, and is saved once it is written', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 900 });
		page.raw.setDefaultTimeout(5000);
		try {
			const { frame } = await openPieceOf(page.raw, 'dialog-error');
			const task = frame.getByRole('dialog', { name: 'Editar elemento' });
			await task.getByText('Escribe un nombre').waitFor();
			await task.getByLabel('Nombre').fill('Elemento nuevo');
			await task.getByRole('button', { name: 'Guardar' }).click();
			await task.waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	}, 60000);

	it.each([[1280, 800], [834, 1112]])('lets a person try a task with fields at %s: one that is wrong keeps it open, and right it is saved', async (width, height) => {
		const page = await openManual('components/dialog', { width, height });
		page.raw.setDefaultTimeout(5000);
		try {
			const { frame } = await openPieceOf(page.raw, 'dialog-task');
			const task = frame.getByRole('dialog', { name: 'Editar elemento' });
			await task.waitFor();
			const name = task.getByLabel('Nombre');
			await name.fill('');
			await task.getByRole('button', { name: 'Guardar' }).click();
			await task.getByText('Escribe un nombre').waitFor();
			await expect.poll(() => name.evaluate((node) => node === document.activeElement)).toBe(true);
			await name.fill('Elemento nuevo');
			await name.press('Enter');
			await task.waitFor({ state: 'detached' });
			await frame.locator('[data-drawn]').getByText('Elemento nuevo').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	for (const width of [390, 834, 1280]) {
		it(`lets a person answer a question at ${width}: it is told as an alert, and either answer closes it`, async () => {
			const page = await openManual('components/dialog', { width, height: 800 });
			page.raw.setDefaultTimeout(5000);
			try {
				const { frame } = await openPieceOf(page.raw, 'dialog');
				// It is drawn open without taking the focus of the page: closed, the button of the example opens it as in a product
				await frame.locator('.t-dialog button').first().focus();
				await page.raw.keyboard.press('Escape');
				await frame.locator('.t-dialog').waitFor({ state: 'detached' });
				for (const answer of ['Cancelar', 'Eliminar']) {
					await frame.locator('[data-drawn] button').first().click();
					const question = frame.getByRole('alertdialog', { name: '¿Eliminar este elemento?' });
					await question.waitFor();
					// The safe answer has the focus, and the title is centered by the example
					await expect.poll(() => frame.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Cancelar');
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
				const { demo, frame } = await openPieceOf(page.raw, 'dialog-detail');
				const detail = frame.getByRole('dialog', { name: 'Elemento uno' });
				await detail.waitFor();
				// As wide as its window lets it, and whole in it
				const [own, around] = [(await detail.boundingBox())!, (await demo.locator('iframe').boundingBox())!];
				expect(Math.round(own.width)).toBe(Math.min(1024, Math.round(around.width) - 48));
				expect(await detail.evaluate((node) => [node, ...node.querySelectorAll('*')].filter((one) => /auto|scroll/.test(getComputedStyle(one).overflowY) && one.scrollHeight > one.clientHeight + 1).length)).toBe(0);
				expect(await detail.locator('.t-dialog-foot').count()).toBe(0);
				const [text, facts] = [(await detail.locator('section').boundingBox())!, (await detail.locator('aside').boundingBox())!];
				if (around.width <= 760) expect(facts.y).toBeGreaterThanOrEqual(text.y + text.height);
				else expect([facts.y, facts.x > text.x + text.width]).toEqual([text.y, true]);
				for (const one of [page.raw, frame]) expect(await one.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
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
			const { frame } = await openPieceOf(page.raw, 'dialog-stacked');
			const dialog = (await frame.locator('.t-dialog').boundingBox())!;
			const answers = await frame.locator('.t-dialog .t-decide>button').all();
			expect(answers).toHaveLength(2);
			for (const one of answers) {
				const box = (await one.boundingBox())!;
				expect([Math.round(box.x - dialog.x), Math.round(dialog.x + dialog.width - box.x - box.width)]).toEqual([24, 24]);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves a title inside an example with the voice of its piece, not the one of the headings of the page', async () => {
		const page = await openManual('components/dialog', { width: 1280, height: 800 });
		page.raw.setDefaultTimeout(5000);
		try {
			const { frame } = await openPieceOf(page.raw, 'dialog-detail');
			const voice = (query: string, where: typeof frame | typeof page.raw = frame) =>
				where.locator(query).first().evaluate((node) => (({ fontSize, marginTop, display }) => ({ fontSize, marginTop, display }))(getComputedStyle(node)));
			expect(await voice('.t-dialog-head h2')).toEqual({ fontSize: '22px', marginTop: '0px', display: 'block' });
			expect(await voice('.t-dialog h3')).toEqual({ fontSize: '16px', marginTop: '0px', display: 'block' });
			expect(await voice('#states', page.raw)).toEqual({ fontSize: '30px', marginTop: '64px', display: 'flex' });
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
				['El detalle de un elemento, en el teléfono', 'Sheet'],
				['El detalle de un elemento, en tableta', 'Dialog'],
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
