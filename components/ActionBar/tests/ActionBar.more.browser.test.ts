import { afterAll, describe, expect, it } from 'vitest';
import { BAR, acts, bar, focused, give, heard, using } from '../../../tests/browser/action-bar';
import { closeHarness } from '../../../tests/browser/harness';

afterAll(closeHarness);

const FIVE = 'Exportar,Archivar,!Duplicar,Imprimir,Quitar';

describe('ActionBar with four actions or more', () => {
	it.each(['Exportar,Archivar,Duplicar,Eliminar', FIVE])('keeps two and «Más» in view, whole at 320 too: %s', async (names) => {
		for (const width of [320, 390])
			await using({ width, props: { names, chosen: '1' } }, async (page) => {
				const drawn = await acts(page);
				expect(drawn.map(({ name }) => name)).toEqual(['Exportar', 'Archivar', 'Más']);
				for (const one of drawn) {
					expect(one).toMatchObject({ whole: true, icon: true, height: 54 });
					expect(one.width).toBeCloseTo(drawn[0].width, 1);
				}
			});
	});

	it('opens the others over the bar, 8 from it and at its end, in their order', () =>
		using({ props: { names: FIVE, chosen: '1' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Más' }).click();
			await page.settled();
			const menu = page.raw.getByRole('menu', { name: 'Más' });
			expect((await menu.getByRole('menuitem').allInnerTexts()).map((name) => name.trim())).toEqual(['Duplicar', 'Imprimir', 'Quitar']);
			expect(await menu.locator('.t-ico').count()).toBe(3);
			const [over, under] = [await page.rect('.t-chosenbar [role="menu"]'), await page.rect(BAR)];
			expect(under.top - over.bottom).toBeCloseTo(8, 1);
			expect(under.right - over.right).toBeCloseTo(0, 1);
			await menu.getByRole('menuitem', { name: 'Imprimir' }).click();
			expect(await heard(page)).toBe('Imprimir');
			await expect.poll(() => focused(page)).toBe('Más');
		}));

	it('has one that does not apply off in the menu, where it does nothing', () =>
		using({ props: { names: FIVE, chosen: '1' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Más' }).click();
			const off = page.raw.getByRole('menuitem', { name: 'Duplicar' });
			expect(await off.getAttribute('aria-disabled')).toBe('true');
			await off.click({ force: true });
			expect(await heard(page)).toBe('');
		}));

	it('comes back with its menu closed when what was chosen went with the menu open', () =>
		using({ props: { names: FIVE, chosen: '1' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Más' }).click();
			await give(page, { picked: [] });
			await page.settled();
			await give(page, { picked: [2] });
			await page.settled();
			await expect.poll(() => bar(page).getByRole('button', { name: 'Más' }).getAttribute('aria-expanded')).toBe('false');
			expect(await page.raw.getByRole('menu', { name: 'Más' }).count()).toBe(0);
		}));

	it('gets smaller again after its menu went while it was open, and brings it back closed', () =>
		using({ props: { names: FIVE, chosen: '1' } }, async (page) => {
			await bar(page).getByRole('button', { name: 'Más' }).click();
			await give(page, { names: 'Exportar,Archivar,Eliminar' });
			await page.scrollTo(300);
			await expect.poll(async () => (await page.rect(BAR)).height).toBe(52);
			await give(page, { names: FIVE });
			await page.settled();
			expect(await page.raw.getByRole('menu', { name: 'Más' }).count()).toBe(0);
		}));

	it('closes only the menu with Escape, and goes whole when an action of the menu leaves nothing chosen, with the focus where it was', () =>
		using({ props: { names: FIVE } }, async (page) => {
			await page.raw.getByRole('checkbox', { name: 'Elemento 4', exact: true }).focus();
			await page.raw.keyboard.press('Space');
			await page.settled();
			const more = bar(page).getByRole('button', { name: 'Más' });
			await more.focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Duplicar');
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => focused(page)).toBe('Más');
			expect(await more.getAttribute('aria-expanded')).toBe('false');
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Duplicar');
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Elemento 4');
			await page.settled();
			expect((await page.style('.t-chosenbar', ['visibility'])).visibility).toBe('hidden');
		}));

	it('says in development that the text of «Más» is missing, once and only with four actions or more', async () => {
		const warned = async (names: string) => {
			const said: string[] = [];
			await using({ props: { names, chosen: '1', more: '' }, prepare: async (raw) => void raw.on('console', (one) => one.type() === 'warning' && said.push(one.text())) }, async (page) => {
				await page.settled();
			});
			return said;
		};
		expect(await warned('Exportar,Archivar,Eliminar')).toEqual([]);
		const said = await warned('Exportar,Archivar,Duplicar,Eliminar');
		expect(said).toHaveLength(1);
		expect(said[0]).toMatch(/^ActionBar: .*`moreLabel`/);
	});
});
