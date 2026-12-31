import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

const OPEN = '.t-menu-wrap:not(.is-closed) > .t-menu';
const desk = { width: 1280, height: 900 };
const phone = { width: 390, height: 844, touch: true };

async function openMenus(options: typeof desk) {
	const page = await openManual('components/menus-and-dialogs', options);
	page.raw.setDefaultTimeout(5000);
	return page;
}

describe('the page of Menu in the manual', () => {
	it.each([['a computer', desk], ['a phone', phone]])('is tried open with its controls, which change it and its code, and nothing around it moves, on %s', async (_, options) => {
		const page = await openMenus(options);
		try {
			const { demo, frame } = await openPieceOf(page.raw, 'try-menu');
			const menu = frame.locator(OPEN);
			const panel = demo.getByRole('group', { name: 'Opciones de Menu' });
			const turn = (name: string) => demo.getByRole('switch', { name }).click();
			const code = () => demo.locator('pre').first().innerText();
			const around = async () => [await page.raw.evaluate(() => scrollY), (await demo.locator('iframe').boundingBox())!.height, (await demo.locator('[data-stage]').boundingBox())!.y];
			// On a phone its code is closed until it is asked for
			if (options === phone) await demo.getByRole('button', { name: 'Ver código' }).click();
			// Every control in sight before it is measured: the one that is not would be brought into view as it is used
			await panel.evaluate((one) => one.scrollIntoView({ block: 'end' }));
			const at = await around();
			await menu.evaluate((one) => ((one as unknown as { same: boolean }).same = true));
			expect(await menu.getByRole('menuitem').allInnerTexts()).toEqual(['Editar', 'Duplicar', 'Compartir', 'Eliminar']);
			await turn('Una apagada');
			await menu.getByText('Ya hay una copia').waitFor();
			await turn('Eliminar aparte');
			await expect.poll(() => menu.getByRole('menuitem').count()).toBe(3);
			await turn('Íconos');
			await expect.poll(() => menu.locator('svg').count()).toBe(0);
			// The same menu, open all along
			expect(await menu.evaluate((one) => (one as unknown as { same?: boolean }).same)).toBe(true);
			await expect.poll(code).toMatch(/value: 'copy', label: 'Duplicar', off: true, reason: 'Ya hay una copia'/);
			expect(await code()).not.toMatch(/EDIT|danger|look|\{#if/);
			await demo.getByLabel('Botón', { exact: true }).selectOption({ label: 'Solo, en medio' });
			await frame.locator('.t-menu-wrap--center:not(.is-closed)').waitFor();
			const [list, button] = [(await menu.boundingBox())!, (await frame.locator('[aria-haspopup="menu"]').boundingBox())!];
			expect(list.x + list.width / 2).toBeCloseTo(button.x + button.width / 2, 0);
			await expect.poll(code).toMatch(/\bcenter\b/);
			expect(await around()).toEqual(at);
		} finally {
			await page.close();
		}
	}, 60000);

	it('closes with Escape and gives the focus back to its button', async () => {
		const page = await openMenus(desk);
		try {
			const { frame } = await openPieceOf(page.raw, 'try-menu');
			const button = frame.locator('[aria-haspopup="menu"]');
			await button.focus();
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => button.getAttribute('aria-expanded')).toBe('false');
			await button.press('Enter');
			await expect.poll(() => frame.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Editar');
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => button.getAttribute('aria-expanded')).toBe('false');
			await expect.poll(() => button.evaluate((one) => one === document.activeElement)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws each state of its place open: under its button, over it and at the margin', async () => {
		const page = await openMenus(phone);
		try {
			const placed = async (id: string) => {
				const { frame } = await openPieceOf(page.raw, id);
				return frame.locator(OPEN).evaluate((menu) => {
					const [own, button] = [menu.getBoundingClientRect(), document.querySelector('[aria-haspopup="menu"]')!.getBoundingClientRect()];
					return { under: own.top > button.bottom, over: own.bottom < button.top, right: Math.round(own.right - button.right), left: Math.round(own.left) };
				});
			};
			expect(await placed('option-off')).toMatchObject({ under: true, right: 0 });
			expect(await placed('upward')).toMatchObject({ over: true, right: 0 });
			expect(await placed('at-the-margin')).toMatchObject({ under: true, left: 16 });
		} finally {
			await page.close();
		}
	}, 60000);

	it('says what was chosen in the menu of a row, and asks before deleting', async () => {
		const page = await openMenus(desk);
		try {
			const list = page.raw.locator('[data-demo="in-a-list"]');
			await list.getByRole('button', { name: 'Opciones de Elemento dos' }).click();
			await list.locator(OPEN).getByRole('menuitem', { name: 'Duplicar' }).click();
			await list.getByText('Duplicar: Elemento dos').waitFor();
			const { frame } = await openPieceOf(page.raw, 'before-deleting');
			await frame.locator(OPEN).getByRole('menuitem', { name: 'Eliminar' }).click();
			const question = frame.getByRole('alertdialog', { name: '¿Eliminar Elemento uno?' });
			await question.getByRole('button', { name: 'Cancelar' }).click();
			await question.waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	}, 60000);
});
