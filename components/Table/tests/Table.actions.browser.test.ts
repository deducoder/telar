import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const line = (page: FixturePage) => page.raw.locator('.t-table-chosen');
const bar = (page: FixturePage) => page.raw.locator('.t-chosenbar');
const one = (page: FixturePage, name: string) => page.raw.getByRole('checkbox', { name: `Elegir ${name}` });
/** Where the actions are, by the name of the first one. */
const places = async (page: FixturePage) => ({ line: await line(page).getByRole('button', { name: 'Exportar' }).isVisible(), bar: await bar(page).getByRole('button', { name: 'Exportar' }).isVisible() });

describe('what is done with the chosen rows of a Table', () => {
	it('is in the line of the title when there is room, with what does not apply drawn off', () =>
		using({ props: { choose: 'p1 p3', acts: '3' } }, async (page) => {
			expect(await places(page)).toEqual({ line: true, bar: false });
			expect(await line(page).getByRole('button', { name: 'Pausar' }).isDisabled()).toBe(true);
			const [last] = (await boxes(page, '.t-table-do .t-btn')).slice(-1);
			expect(last.right).toBeCloseTo((await boxes(page, 'tbody tr'))[0].right, 0);
			await line(page).getByRole('button', { name: 'Exportar' }).click();
			expect(await page.attribute('.telar', 'data-said')).toBe('Exportar p1 p3');
		}));

	it('is in the bar at the bottom on a phone, while something is chosen', () =>
		using({ ...PHONE, props: { choose: '1', acts: '2' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await page.settled();
			expect(await places(page)).toEqual({ line: false, bar: false });
			await one(page, 'Taza de barro').check();
			await page.settled();
			expect(await places(page)).toEqual({ line: false, bar: true });
			expect(await page.raw.getByRole('group', { name: 'Con lo elegido' }).count()).toBe(1);
			await one(page, 'Taza de barro').uncheck();
			await page.settled();
			expect(await places(page)).toEqual({ line: false, bar: false });
		}));

	it('changes of place with the width of the table, and is never in both', () =>
		using({ width: 700, props: { choose: 'p1', acts: '2' } }, async (page) => {
			expect(await places(page)).toEqual({ line: true, bar: false });
			await page.raw.setViewportSize({ width: 500, height: 800 });
			await expect.poll(() => places(page)).toEqual({ line: false, bar: true });
			await page.raw.setViewportSize({ width: 700, height: 800 });
			await expect.poll(() => places(page)).toEqual({ line: true, bar: false });
		}));

	it.each([['with room', { width: 700 }], ['on a phone', PHONE]] as const)('keeps the first two in view and the others in a menu, when they are four or more, %s', (_, size) =>
		using({ ...size, props: { choose: 'p2', acts: '5' } }, async (page) => {
			const place = size === PHONE ? bar(page) : line(page);
			expect((await place.getByRole('button').allInnerTexts()).map((one) => one.trim()).filter(Boolean)).toEqual(['Exportar', 'Pausar', 'Más']);
			await place.getByRole('button', { name: 'Más' }).click();
			await page.raw.getByRole('menuitem', { name: 'Archivar' }).click();
			expect(await page.attribute('.telar', 'data-said')).toBe('Archivar p2');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width);
		})
	);

	it('leaves the title back when it leaves nothing chosen, with the focus in the table', () =>
		using({ props: { choose: 'p1', acts: '3' } }, async (page) => {
			await line(page).getByRole('button', { name: 'Cambiar precio' }).click();
			await page.settled();
			expect(await page.raw.locator('.t-table-title').isVisible()).toBe(true);
			expect(await page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label'))).toBe('Elegir todo');
		}));

	it('leaves room under the last row in the box that scrolls', () =>
		using({ ...PHONE, props: { choose: 'p1', acts: '2', scrolls: '1' } }, async (page) => {
			await page.settled();
			expect(parseFloat((await page.style('#place', ['padding-bottom']))['padding-bottom'])).toBeGreaterThan(60);
		}));
});
