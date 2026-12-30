import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
const MORE = { name: 'Más opciones' };
const open = (acts: number, props: Record<string, string> = {}) => openFixture('AppBarFixture', { ...phone, props: { acts: String(acts), ...props } });
/** The buttons that are seen at the end of the line, from left to right, by the name each one says. */
const seen = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.t-appbar-acts :is(button,a):not([role="menuitem"])')]
			.filter((one) => one.checkVisibility({ visibilityProperty: true }))
			.map((one) => [one.getAttribute('aria-label') ?? one.textContent!.trim(), Math.round(one.getBoundingClientRect().height)])
	);
const menu = async (page: FixturePage) => {
	await page.raw.getByRole('button', MORE).click();
	await page.settled();
	return page.raw.getByRole('menuitem').allTextContents();
};

describe('the actions of an AppBar on a phone', () => {
	for (const [acts, buttons, rest] of [
		[1, ['Crear elemento'], []],
		[2, ['Crear elemento', 'Buscar'], []],
		[3, ['Crear elemento', 'Más opciones'], ['Buscar', 'Compartir']],
		[5, ['Crear elemento', 'Más opciones'], ['Buscar', 'Compartir', 'Ayuda', 'Ajustes']]
	] as const) {
		it(`shows ${buttons.length} of ${acts}${rest.length ? ', with the others in a menu in their order' : ''}`, async () => {
			const page = await open(acts);
			try {
				expect(await seen(page)).toEqual(buttons.map((name) => [name, 44]));
				// Two go in one pill with a name; one goes alone in its circle
				expect(await page.raw.getByRole('group', { name: 'Acciones de la página' }).count()).toBe(buttons.length > 1 ? 1 : 0);
				const [head, last] = [await page.rect('.t-appbar'), await page.rect('.t-appbar-acts')];
				expect([Math.round(last.right - head.right), Math.round(last.width)]).toEqual([0, buttons.length > 1 ? 96 : 44]);
				if (rest.length) expect(await menu(page)).toEqual(rest);
				else expect(await page.raw.getByRole('button', MORE).count()).toBe(0);
			} finally {
				await page.close();
			}
		});
	}

	it('draws no line with an empty list', async () => {
		const page = await open(0);
		try {
			expect(await page.raw.locator('.t-appbar-row').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('does what each one does once, in view and in the menu, and follows the one that is a link', async () => {
		const page = await open(5);
		try {
			await page.raw.getByRole('button', { name: 'Crear elemento' }).click();
			await menu(page);
			await page.raw.getByRole('menuitem', { name: 'Compartir' }).click();
			await expect.poll(() => page.attribute('.telar', 'data-done')).toBe('Crear elemento.Compartir.');
			await page.settled();
			await menu(page);
			expect(await page.raw.getByRole('menuitem', { name: 'Ayuda' }).getAttribute('href')).toBe('#ayuda');
			await page.raw.getByRole('menuitem', { name: 'Ayuda' }).click();
			expect(await page.evaluate<string>('location.hash')).toBe('#ayuda');
			expect(await page.attribute('.telar', 'data-done')).toBe('Crear elemento.Compartir.');
		} finally {
			await page.close();
		}
	});

	it('draws the buttons of the product as they are, with no menu', async () => {
		const page = await open(5, { own: 'yes' });
		try {
			expect(await seen(page)).toEqual([['Crear', 44]]);
			expect(await page.raw.getByRole('button', MORE).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('is reached with the keyboard from the way back to its last button, in the order they are seen', async () => {
		const page = await open(3, { back: 'yes' });
		try {
			const names: (string | null)[] = [];
			for (let at = 0; at < 3; at++) {
				await page.raw.keyboard.press('Tab');
				names.push(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label')));
			}
			expect(names).toEqual(['Regresar a Inicio', 'Crear elemento', 'Más opciones']);
		} finally {
			await page.close();
		}
	});
});
