import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

describe('the page of CommandPalette in the manual', () => {
	it.each([['a computer', { width: 1280, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]])('is tried open with its controls, which change it with what was written and its code, and nothing around it moves, on %s', async (_, options) => {
		const page = await openManual('components/command-palette', { ...options, reducedMotion: true });
		page.raw.setDefaultTimeout(5000);
		try {
			const { demo, frame } = await openPieceOf(page.raw, 'try-command-palette');
			const palette = frame.locator('.t-palette[aria-modal="true"]');
			const code = () => demo.locator('pre').first().innerText();
			const turn = (name: string) => demo.getByRole('switch', { name }).click();
			const around = async () => [await page.raw.evaluate(() => scrollY), (await demo.locator('iframe').boundingBox())!.height, (await demo.locator('[data-stage]').boundingBox())!.y];
			await palette.locator('input').fill('cobro');
			await palette.getByText('Sin resultados para «cobro»', { exact: true }).last().waitFor();
			// On a phone its code is closed until it is asked for
			if (options.width < 720) await demo.getByRole('button', { name: 'Ver código' }).click();
			await demo.getByRole('group', { name: 'Opciones de CommandPalette' }).evaluate((one) => one.scrollIntoView({ block: 'end' }));
			const at = await around();
			await turn('Otros nombres');
			await expect.poll(() => palette.locator('[role="option"] b').allTextContents()).toEqual(['Facturas']);
			expect(await palette.locator('input').inputValue()).toBe('cobro');
			await turn('Segunda línea');
			await expect.poll(() => palette.locator('[role="option"] small').count()).toBe(0);
			await demo.getByLabel('Textos', { exact: true }).selectOption({ label: 'Los tuyos' });
			await expect.poll(() => palette.locator('[role="group"]').first().getAttribute('aria-label')).toBe('Lo más parecido');
			await expect.poll(code).toMatch(/names: \[\s*(\d+\s*)?'Cobros'/);
			expect(await code()).toContain('bestLabel="Lo más parecido"');
			expect(await code()).not.toMatch(/detail:|\$only|\$icons/);
			expect(await around()).toEqual(at);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes with Escape and gives the focus back to its button, and answers to its keys unless they are taken away', async () => {
		const page = await openManual('components/command-palette', { width: 1280, height: 900, reducedMotion: true });
		page.raw.setDefaultTimeout(5000);
		try {
			const { demo, frame } = await openPieceOf(page.raw, 'try-command-palette');
			const palette = frame.locator('.t-palette');
			const button = frame.getByRole('button', { name: 'Abrir la paleta', includeHidden: true });
			await palette.locator('input').focus();
			await page.raw.keyboard.press('Escape');
			await palette.waitFor({ state: 'detached' });
			await button.press('Enter');
			await palette.waitFor();
			await page.raw.keyboard.press('Escape');
			await palette.waitFor({ state: 'detached' });
			await expect.poll(() => button.evaluate((one) => one === document.activeElement)).toBe(true);
			await button.press('Control+k');
			await palette.waitFor();
			await page.raw.keyboard.press('Escape');
			await palette.waitFor({ state: 'detached' });
			await demo.getByRole('switch', { name: 'Sin atajo' }).click();
			await expect.poll(() => demo.locator('pre').first().innerText()).toContain('shortcut={false}');
			await button.press('Control+k');
			await frame.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect(await palette.count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws each of its states open, and says that an action was done', async () => {
		const page = await openManual('components/command-palette', { width: 1280, height: 900, reducedMotion: true });
		page.raw.setDefaultTimeout(5000);
		try {
			const groups = async (id: string) => {
				const { frame } = await openPieceOf(page.raw, id);
				return frame.locator('.t-palette [role="group"]').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')));
			};
			expect(await groups('nothing-written')).toEqual(['Recientes', 'Acciones', 'Ir a']);
			expect(await groups('written')).toEqual(['Mejor resultado', 'Facturas', 'Acciones']);
			expect(await groups('no-results')).toEqual([]);
			const { frame } = await openPieceOf(page.raw, 'say-it-was-done');
			await frame.getByRole('option', { name: 'Pausar pedidos' }).click();
			await frame.locator('.t-toast').getByText('Pedidos en pausa').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`says how to use it and its rules, and has an example that works right there, on ${name}`, async () => {
			const page = await openManual('components/command-palette', { ...size, reducedMotion: true });
			try {
				expect(await page.raw.textContent('h1')).toBe('Command palette');
				const text = (await page.raw.textContent('main'))!;
				for (const said of ['storageKey', 'shortcut', 'onselect', 'Rules']) expect(text, said).toContain(said);
				// It has no board in the canvas, so it names none
				expect(await page.raw.locator('main [data-board]').count()).toBe(0);
				const { frame } = await openPieceOf(page.raw, 'palette');
				const address = page.raw.url();
				const palette = frame.locator('.t-palette[aria-label="Ejemplo de paleta"]');
				await palette.waitFor();
				await palette.locator('input').fill('factu');
				expect(await palette.locator('[role="option"] b').first().textContent()).toBe('Facturas');
				await palette.locator('[role="option"]').first().click();
				await palette.waitFor({ state: 'detached' });
				// The example stays in its page, and what was chosen is now a recent
				expect(page.raw.url()).toBe(address);
				await frame.getByRole('button', { name: 'Abrir la paleta' }).click();
				expect(await palette.locator('[role="group"]').first().getAttribute('aria-label')).toBe('Recientes');
				for (const one of [page.raw, frame]) expect(await one.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});
