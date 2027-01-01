import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';
import { countLongTimers, longTimersOver, openPieceOf, quietIn } from './drawn';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`an example of the manual is the loose component (${theme})`, () => {
		it('shows the toast in a loop inside its box and lets the person pause it', async () => {
			const page = await openManual('components/toast', { width: 390, height: 844, touch: true, theme, prepare: countLongTimers(3000) });
			try {
				const demo = page.raw.locator('[data-demo="resting"]');
				await demo.scrollIntoViewIfNeeded();
				const toast = demo.locator('.t-toast');
				await toast.first().waitFor({ state: 'visible' });
				const box = (await demo.locator('[data-stage]').boundingBox())!;
				const at = (await toast.first().boundingBox())!;
				expect(at.y).toBeGreaterThanOrEqual(box.y);
				expect(at.y + at.height).toBeLessThanOrEqual(box.y + box.height + 1);
				// It leaves on its own and comes back
				await toast.first().waitFor({ state: 'detached', timeout: 15000 });
				await toast.first().waitFor({ state: 'visible', timeout: 15000 });
				// A button pauses the loop: once it leaves it does not come back
				await demo.getByRole('button', { name: 'Pausar ciclo' }).click();
				await toast.first().waitFor({ state: 'detached', timeout: 15000 });
				await longTimersOver(page);
				expect(await toast.count()).toBe(0);
				await demo.getByRole('button', { name: 'Reanudar ciclo' }).click();
				await toast.first().waitFor({ state: 'visible', timeout: 15000 });
			} finally {
				await page.close();
			}
		}, 90000);

		it.each([['dialog', 'dialog'], ['menus-and-dialogs', 'action-sheet']])('draws the real layer of an example open, closes it and opens it again from its button, in %s', async (doc, id) => {
			const page = await openManual(`components/${doc}`, { width: 390, height: 844, touch: true, theme });
			try {
				const { frame } = await openPieceOf(page.raw, id);
				const layer = frame.locator('.t-dialog, .t-sheet').first();
				await layer.waitFor({ state: 'visible' });
				await layer.locator('button').first().focus();
				await page.raw.keyboard.press('Escape');
				await layer.waitFor({ state: 'detached' });
				await frame.locator('[data-drawn] button').first().click();
				await layer.waitFor({ state: 'visible' });
				await quietIn(page, frame);
				// A real layer covers its window as in a product, and neither the window nor the page goes sideways
				for (const one of [page.raw, frame]) expect(await one.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
				await page.raw.keyboard.press('Escape');
				await layer.waitFor({ state: 'detached' });
			} finally {
				await page.close();
			}
		}, 90000);

		it.each([390, 1280])('lets the actions of an element be tried in a Sheet at %s, with Eliminar last and apart', async (width) => {
			const page = await openManual('components/menus-and-dialogs', { width, height: 844, touch: width === 390, theme });
			try {
				const { frame } = await openPieceOf(page.raw, 'action-sheet');
				expect(await frame.getByRole('button', { name: 'Opciones de Elemento uno', includeHidden: true }).count()).toBe(1);
				const sheet = frame.locator('.t-sheet');
				await sheet.waitFor({ state: 'visible' });
				expect(await sheet.locator('h4').textContent()).toBe('Elemento uno');
				expect(await sheet.locator('.t-sheet-head button').getAttribute('aria-label')).toBe('Cerrar');
				expect((await sheet.locator('.t-row-open, .t-btn--danger').allTextContents()).map((text) => text.trim())).toEqual(['Editar', 'Duplicar', 'Compartir', 'Eliminar']);
				const [last, eliminate] = await Promise.all([sheet.locator('.t-row').last().boundingBox(), sheet.locator('.t-btn--danger').boundingBox()]);
				expect(Math.round(eliminate!.y - (last!.y + last!.height))).toBeGreaterThan(8);
				await sheet.locator('.t-row-open', { hasText: 'Duplicar' }).click();
				await sheet.waitFor({ state: 'detached' });
				// Drawn open it leaves the focus of the page alone; opened by a person, the focus enters its first action
				await frame.getByRole('button', { name: 'Opciones de Elemento uno' }).click();
				await sheet.waitFor({ state: 'visible' });
				await expect.poll(() => frame.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Editar');
			} finally {
				await page.close();
			}
		}, 90000);

		it('puts the focus in the first action of the options of a page on a phone', async () => {
			const page = await openManual('components/app-bar', { width: 390, height: 844, touch: true, theme });
			try {
				const demo = page.raw.locator('[data-demo="your-own-buttons"]');
				await demo.scrollIntoViewIfNeeded();
				await demo.getByRole('button', { name: 'Más opciones de solicitudes' }).click();
				await demo.locator('.t-sheet').waitFor({ state: 'visible' });
				const focused = () => page.raw.evaluate(() => document.activeElement?.textContent?.trim());
				await expect.poll(focused).toBe('Pausar solicitudes');
				await page.quiet();
				expect(await focused()).toBe('Pausar solicitudes');
			} finally {
				await page.close();
			}
		}, 60000);

		it('enables the button of the sheet that saves nothing yet once its name changes', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 844, touch: true, theme });
			try {
				const { frame } = await openPieceOf(page.raw, 'nothing-to-save');
				const check = frame.locator('.t-sheet-foot .t-btn--primary');
				await check.waitFor({ state: 'visible' });
				expect(await check.isDisabled()).toBe(true);
				const name = frame.locator('.t-sheet .t-input');
				const saved = await name.inputValue();
				await name.fill(`${saved} bis`);
				await expect.poll(() => check.isDisabled()).toBe(false);
				// Back to what is saved there is nothing to save again
				await name.fill(saved);
				await expect.poll(() => check.isDisabled()).toBe(true);
				await name.fill(`${saved} bis`);
				await check.click();
				await frame.locator('.t-sheet').waitFor({ state: 'detached' });
				// What it saved is what it opens with next, with nothing to save
				await frame.locator('[data-drawn] button').first().click();
				await check.waitFor({ state: 'visible' });
				expect(await name.inputValue()).toBe(`${saved} bis`);
				expect(await check.isDisabled()).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);

		it('answers the action in the head of the sheet that only shows a detail', async () => {
			const page = await openManual('components/sheets', { width: 390, height: 844, touch: true, theme });
			try {
				const { frame } = await openPieceOf(page.raw, 'head-action');
				const action = frame.locator('.t-sheet-header [aria-label="Compartir"]');
				await action.waitFor({ state: 'visible' });
				const answer = frame.locator('.t-sheet [role="status"]');
				expect((await answer.textContent())!.trim()).toBe('');
				await action.tap();
				await expect.poll(async () => (await answer.textContent())!.trim()).toBe('Aquí el producto comparte el elemento.');
				// Closed and opened again, it starts without an answer
				await frame.locator('.t-sheet-header [aria-label="Cerrar"]').click();
				await frame.locator('.t-sheet').waitFor({ state: 'detached' });
				await frame.locator('[data-drawn] button').first().click();
				await action.waitFor({ state: 'visible' });
				expect((await answer.textContent())!.trim()).toBe('');
			} finally {
				await page.close();
			}
		}, 90000);
	});
}
