import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const action = (page: FixturePage, name: string) => page.raw.locator('.t-table tbody').getByRole('button', { name, exact: true });
const said = (page: FixturePage) => page.attribute('.telar', 'data-said');
/** Where a finger or a pointer does not find a button of a row, at the edge of its 44: 21 from its middle, since a browser looks at whole pixels and the next one starts at 22. */
const missed = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => {
		const near = (one: Element, by: number[]) => {
			const { left, top, width, height } = one.getBoundingClientRect();
			const found = document.elementFromPoint(left + width / 2 + by[0], top + height / 2 + by[1]);
			return !!found && one.contains(found);
		};
		return [...document.querySelectorAll(selector)].flatMap((one) => [[-21, 0], [21, 0], [0, -21], [0, 21]].filter((by) => !near(one, by)).map((by) => `${one.getAttribute('aria-label')} ${by}`));
	}, selector);

describe('what is done with each row of a Table', () => {
	it('is an icon at the end of its row, called by what it does and to what, that says its name when it is pointed at', () =>
		using({ props: { does: '3' } }, async (page) => {
			expect(await page.raw.locator('tbody tr').first().getByRole('button').count()).toBe(3);
			expect(await page.raw.locator('tbody tr').first().getByRole('button').allInnerTexts()).toEqual(['', '', '']);
			await action(page, 'Editar Libreta cosida').hover();
			await expect.poll(() => page.raw.locator('.t-tip').filter({ visible: true }).allInnerTexts()).toEqual(['Editar']);
			await action(page, 'Editar Libreta cosida').click();
			expect(await said(page)).toBe('Editar Libreta cosida');
			expect(await page.raw.getByRole('columnheader', { name: 'Acciones' }).count()).toBe(1);
		}));

	it('is drawn off in the row it does not apply to, and is different in each one', () =>
		using({ props: { does: '2' } }, async (page) => {
			expect(await action(page, 'Pausar Rebozo de algodón').isDisabled()).toBe(true);
			expect(await action(page, 'Pausar Taza de barro').isDisabled()).toBe(false);
		}));

	it.each([['with a mouse', {}, {}], ['with a mouse, in a group', {}, { kind: 'group' }], ['on a tablet', { touch: true }, {}], ['on a tablet, in a group', { touch: true }, { kind: 'group' }]] as const)('has its own room, touches neither the data nor the edge of its row, and is reached in 44, %s', (_, size, props) =>
		using({ ...size, props: { does: '3', status: '1', ...props } }, async (page) => {
			const rows = await boxes(page, 'tbody tr');
			const buttons = await boxes(page, 'tbody .t-table-go .t-iconbtn');
			const data = await boxes(page, 'tbody .t-table-state .t-badge');
			for (const [at, row] of rows.entries()) {
				const mine = buttons.slice(at * 3, at * 3 + 3);
				expect(mine[0].left).toBeGreaterThanOrEqual(data[at].right + 8);
				expect(row.right - mine[2].right).toBeGreaterThanOrEqual(8);
				for (const one of mine) expect([one.top - row.top, row.bottom - one.bottom].every((gap) => gap >= 4)).toBe(true);
			}
			expect(await missed(page, 'tbody .t-table-go .t-iconbtn')).toEqual([]);
		}));

	it('takes the place of the arrow in a row that opens, which still opens when it is touched', () =>
		using({ props: { does: '2', heard: '1' } }, async (page) => {
			expect(await page.raw.locator('.t-table-open > .t-ico').count()).toBe(0);
			await action(page, 'Pausar Taza de barro').click();
			expect(await said(page)).toBe('Pausar Taza de barro');
			const [row] = await boxes(page, 'tbody tr');
			await page.raw.mouse.click(row.left + 200, row.top + 6);
			expect(await said(page)).toBe('Taza de barro');
		}));

	it('keeps its place while the data arrives, and has none in the sum', () =>
		using({ props: { does: '2', loading: '1' } }, async (page) => {
			const [before] = await boxes(page, 'thead th:nth-child(4)');
			await page.raw.locator('#arrive').click();
			await action(page, 'Editar Taza de barro').waitFor();
			expect((await boxes(page, 'thead th:nth-child(4)'))[0].right).toBe(before.right);
		}));
});

describe('the actions of a row that are quiet', () => {
	const seen = (page: FixturePage) => page.raw.locator('tbody .t-table-go').evaluateAll((all) => all.map((one) => Number(getComputedStyle(one).opacity)));

	it('are seen on the row that is pointed at', () =>
		using({ reducedMotion: true, props: { does: '2', quiet: '1' } }, async (page) => {
			await page.raw.mouse.move(0, 0);
			expect(await seen(page)).toEqual([0, 0, 0, 0, 0]);
			await page.raw.locator('tbody tr').nth(2).locator('td').first().hover();
			await expect.poll(() => seen(page)).toEqual([0, 0, 1, 0, 0]);
		}));

	it('are seen on the row that the keyboard is in', () =>
		using({ reducedMotion: true, props: { does: '2', quiet: '1' } }, async (page) => {
			await page.raw.mouse.move(0, 0);
			await page.raw.locator('thead .t-table-sort').last().focus();
			await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
			await expect.poll(() => seen(page)).toEqual([1, 0, 0, 0, 0]);
			expect(await page.raw.evaluate(() => document.activeElement?.closest('.t-table-go') !== null)).toBe(true);
		}));

	it('are always seen on a screen that is touched', () =>
		using({ touch: true, props: { does: '2', quiet: '1' } }, async (page) => {
			expect(await seen(page)).toEqual([1, 1, 1, 1, 1]);
		}));
});

describe('the actions of a row on a phone', () => {
	const opener = (page: FixturePage, name: string) => page.raw.getByRole('button', { name: `Acciones de ${name}` });

	it.each([['products', {}, 'Rebozo de algodón'], ['a group', { kind: 'group' }, 'Venta 1043']] as const)('are in one menu with their names, in a table of %s', (_, props, name) =>
		using({ ...PHONE, props: { does: '3', ...props } }, async (page) => {
			expect(await page.raw.locator('tbody tr').first().getByRole('button').count()).toBe(1);
			await opener(page, name).click();
			const menu = page.raw.getByRole('menu', { name: `Acciones de ${name}` });
			expect(await menu.getByRole('menuitem').allInnerTexts()).toEqual(['Editar', 'Pausar', 'Quitar']);
			expect(await menu.getByRole('menuitem', { name: 'Pausar' }).getAttribute('aria-disabled')).toBe('true');
			expect(await menu.locator('.danger').innerText()).toBe('Quitar');
			await menu.getByRole('menuitem', { name: 'Editar' }).click();
			expect(await said(page)).toBe(`Editar ${name}`);
		}));

	it.each([[390, 'products', { opens: '1' }], [320, 'products', { opens: '1' }], [390, 'a group', { kind: 'group' }]] as const)('keep their own room at %i, in a table of %s: they touch neither the amount nor the edge, and are reached in 44', (width, _, props) =>
		using({ ...PHONE, width, props: { does: '2', ...props } }, async (page) => {
			const rows = await boxes(page, 'tbody tr');
			const keys = await boxes(page, 'tbody .t-table-key');
			const buttons = await boxes(page, 'tbody .t-table-go .t-iconbtn');
			expect(buttons).toHaveLength(rows.length);
			for (const [at, one] of buttons.entries()) {
				expect([one.width, one.height]).toEqual([44, 44]);
				expect(one.left).toBeGreaterThanOrEqual(keys[at].right + 4);
				expect(rows[at].right - one.right).toBeGreaterThanOrEqual(4);
			}
			expect(await missed(page, 'tbody .t-table-go .t-iconbtn')).toEqual([]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		}));

	it('leave while rows are chosen, and touching where they were chooses the row', () =>
		using({ ...PHONE, reducedMotion: true, props: { does: '2', choose: '' } }, async (page) => {
			const [at] = await boxes(page, 'tbody .t-table-go .t-iconbtn');
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await page.settled();
			expect(await opener(page, 'Taza de barro').isVisible()).toBe(false);
			await page.raw.touchscreen.tap(at.left + 22, at.top + 22);
			expect(await page.attribute('.telar', 'data-chosen')).toBe('p1');
			expect(await said(page)).toBe('');
		}));
});

describe('the focus after an action of a row', () => {
	const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-labelledby')?.split(' ').map((id) => document.getElementById(id)).map((one) => one?.getAttribute('aria-label') ?? one?.firstChild?.textContent).join(' ') ?? document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.className);

	it('goes to the same one of the row that takes the place of the one that left, and then to the last one', () =>
		using({ props: { does: '3', takes: '1', lines: '3' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Quitar Rebozo de algodón' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Quitar Libreta cosida');
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Quitar Taza de barro');
		}));

	it('stays in its row when the action goes off, on one that takes nothing away', () =>
		using({ props: { does: '3', takes: '1' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Pausar Taza de barro' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('Editar Taza de barro');
		}));

	it('goes to where it says that there is nothing when the last row leaves', () =>
		using({ props: { does: '3', takes: '1', lines: '1', why: '1' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Quitar Taza de barro' }).focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => focused(page)).toBe('t-table-empty');
		}));

	it('is not taken from a person who is in another place', () =>
		using({ props: { does: '3', takes: '1', toolbar: '1' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Editar Taza de barro' }).focus();
			await page.raw.getByRole('searchbox').focus();
			await page.raw.evaluate(() => (window as any).only('p2 p3'));
			await expect.poll(() => page.raw.locator('.t-table tbody tr').count()).toBe(2);
			expect(await page.raw.getByRole('searchbox').evaluate((one) => one === document.activeElement)).toBe(true);
		}));

	it.each(['menu', 'sheet'] as const)('goes to the next row when its %s takes it away on a phone', (menus) =>
		using({ ...PHONE, reducedMotion: true, props: { does: '3', takes: '1', menus } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Acciones de Rebozo de algodón' }).focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole(menus === 'menu' ? 'menuitem' : 'button', { name: 'Quitar', exact: true }).click();
			await expect.poll(() => focused(page)).toBe('Acciones de Libreta cosida');
		}));
});
