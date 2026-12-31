import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const all = (page: FixturePage) => page.raw.getByRole('checkbox', { name: 'Elegir todo' });
const one = (page: FixturePage, name: string) => page.raw.getByRole('checkbox', { name: `Elegir ${name}` });
const button = (page: FixturePage, name: string) => page.raw.getByRole('button', { name });
const chosen = (page: FixturePage) => page.attribute('.telar', 'data-chosen');
const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.textContent?.trim());
const heard = (page: FixturePage) => page.raw.locator('.t-table [role=status]').innerText();
/** `true`, `false` or `mixed`. */
const mark = (page: FixturePage) => all(page).evaluate((box: HTMLInputElement) => (box.indeterminate ? 'mixed' : box.checked));

describe('the rows of a Table that are chosen', () => {
	it('have no checkbox until the product asks for what is chosen', () =>
		using({}, async (page) => {
			expect(await page.raw.locator('.t-table input').count()).toBe(0);
		}));

	it('are counted in the line of the title, and «Elegir todo» takes them all or none', () =>
		using({ props: { choose: '1' } }, async (page) => {
			const line = page.raw.locator('.t-table-chosen');
			expect(await line.isVisible()).toBe(false);
			const [head] = await boxes(page, '.t-table-box');
			await one(page, 'Libreta cosida').check();
			await one(page, 'Taza de barro').check();
			await page.settled();
			expect(await chosen(page)).toBe('p3 p1');
			expect(await line.innerText()).toContain('2 de 5 elegidos');
			expect(await heard(page)).toBe('2 de 5 elegidos');
			expect(await page.raw.locator('.t-table-title').isVisible()).toBe(false);
			expect(await mark(page)).toBe('mixed');
			// The line changes in its place: the table does not move
			expect((await boxes(page, '.t-table-box'))[0]).toEqual(head);
			await all(page).check();
			expect((await chosen(page))?.split(' ').sort()).toEqual(['p1', 'p2', 'p3', 'p4', 'p5']);
			expect(await mark(page)).toBe(true);
			await all(page).uncheck();
			expect(await chosen(page)).toBe('');
			await page.settled();
			expect(await page.raw.locator('.t-table-title').isVisible()).toBe(true);
			expect(await line.isVisible()).toBe(false);
		}));

	it('are counted also when a search leaves them out of view, since an action takes them too', () =>
		using({ props: { choose: 'p1 p2', acts: '1' } }, async (page) => {
			const only = (ids?: string) => page.raw.evaluate((ids) => (window as unknown as { only: (ids?: string) => void }).only(ids), ids);
			await only('p3 p4 p5');
			await page.settled();
			await expect.poll(() => heard(page)).toBe('2 de 5 elegidos');
			expect(await mark(page)).toBe('mixed');
			await one(page, 'Libreta cosida').check();
			await expect.poll(() => heard(page)).toBe('3 de 5 elegidos');
			await button(page, 'Exportar').click();
			expect(await page.attribute('.telar', 'data-said')).toBe('Exportar p1 p2 p3');
			// «Elegir todo» is of the ones in view
			await all(page).check();
			await all(page).uncheck();
			expect(await chosen(page)).toBe('p1 p2');
			await only();
			await expect.poll(() => heard(page)).toBe('2 de 5 elegidos');
		}));

	it('leave their line when none is chosen and there is room again', () =>
		using({ width: 500, height: 800, props: { choose: '', acts: '1' } }, async (page) => {
			await button(page, 'Elegir varias').click();
			await page.raw.setViewportSize({ width: 800, height: 800 });
			await expect.poll(() => page.raw.locator('.t-table-title').isVisible()).toBe(true);
			await expect.poll(() => page.raw.locator('.t-table-chosen').isVisible()).toBe(false);
			await page.raw.setViewportSize({ width: 500, height: 800 });
			await expect.poll(() => button(page, 'Elegir varias').isVisible()).toBe(true);
		}));

	it('stop being chosen with the X, and the focus goes to «Elegir todo»', () =>
		using({ props: { choose: 'p2 p4' } }, async (page) => {
			await button(page, 'Dejar de elegir').click();
			expect(await chosen(page)).toBe('');
			await expect.poll(() => focused(page)).toBe('Elegir todo');
		}));

	it('show it in their surface, and in a group they hide the lines beside them', () =>
		using({ props: { choose: 'v1', kind: 'group', opens: '1' } }, async (page) => {
			const [first, second, third] = await page.raw.evaluate(() => [...document.querySelectorAll('tbody tr')].map((row) => ({ ground: getComputedStyle(row).backgroundColor, line: getComputedStyle(row).backgroundImage !== 'none' })));
			expect(first.ground).not.toBe(third.ground);
			expect([first.line, second.line, third.line]).toEqual([false, false, true]);
			// The checkbox is touched in 44, over the link of its row
			const [box] = await boxes(page, 'tbody .t-check');
			expect(box.width).toBe(20);
			const at = await page.raw.evaluate(([x, y]) => document.elementFromPoint(x, y)?.className, [box.left - 8, box.top - 8]);
			expect(at).toContain('t-check');
			expect(await page.raw.locator('tbody tr:first-child a').count()).toBe(1);
		}));

	it.each(['rows', 'group'])('leave 28 between the checkbox and the name, also under the header, in %s', (kind) =>
		using({ props: { choose: '1', kind } }, async (page) => {
			const box = await boxes(page, 'table .t-check');
			const name = await boxes(page, ':is(th,td):nth-child(2)');
			const [row] = await boxes(page, 'tbody tr');
			expect(new Set(box.map((one) => one.left))).toEqual(new Set([row.left + (kind === 'rows' ? 20 : 8)]));
			for (const one of name) expect(one.left - box[0].right).toBe(28);
		})
	);

	it('follow what the product says: when it leaves none, the title is back', () =>
		using({ ...PHONE, props: { choose: 'p1' } }, async (page) => {
			expect(await page.raw.locator('.t-table-chosen').isVisible()).toBe(true);
			await page.raw.locator('#empty').click();
			await page.settled();
			expect(await page.raw.locator('.t-table-title').isVisible()).toBe(true);
			expect(await button(page, 'Elegir varias').isVisible()).toBe(true);
		}));
});

describe('the rows of a Table that are chosen on a phone', () => {
	const PRODUCTS = { ...PHONE, props: { choose: '1', opens: '1', status: '1' } };

	it('start with a symbol beside the title: the checkboxes come, the arrows leave, and nothing changes its height', () =>
		using(PRODUCTS, async (page) => {
			expect(await one(page, 'Taza de barro').isVisible()).toBe(false);
			const before = await boxes(page, 'tbody tr');
			await button(page, 'Elegir varias').click();
			await page.settled();
			expect(await focused(page)).toBe('Elegir todo');
			expect(await page.raw.locator('.t-table-chosen').innerText()).toContain('Elegir todo');
			expect(await boxes(page, 'tbody tr')).toEqual(before);
			const [box] = await boxes(page, 'tbody .t-check');
			expect(box.left).toBe(before[0].left + 16);
			// The one of all is over the ones of the rows
			expect((await boxes(page, '.t-table-chosen .t-check'))[0].left).toBe(box.left);
			expect(await page.style('.t-table-open>.t-ico', ['opacity'])).toEqual({ opacity: '0' });
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
		}));

	it('are chosen by touching the row anywhere, which does not open it, until «Listo»', () =>
		using(PRODUCTS, async (page) => {
			await button(page, 'Elegir varias').click();
			const address = page.raw.url();
			await page.raw.getByText('Rebozo de algodón').click();
			await page.raw.getByText('Taza de barro').click();
			await one(page, 'Libreta cosida').check();
			expect(await chosen(page)).toBe('p2 p1 p3');
			const [price] = await boxes(page, 'tbody tr:first-child .t-table-num');
			await page.raw.mouse.click(price.left + 4, price.top + 4);
			expect(await chosen(page)).toBe('p2 p3');
			expect(page.raw.url()).toBe(address);
			// With none chosen it waits for others
			await page.raw.getByText('Rebozo de algodón').click();
			await page.raw.getByText('Libreta cosida').click();
			expect(await page.raw.locator('.t-table-chosen').innerText()).toContain('Elegir todo');
			await page.raw.getByText('Libreta cosida').click();
			await button(page, 'Listo').click();
			expect(await chosen(page)).toBe('');
			await expect.poll(() => focused(page)).toBe('Elegir varias');
			await page.raw.getByText('Taza de barro').click();
			await expect.poll(() => new URL(page.raw.url()).hash).toBe('#p1');
		}));

	it('move aside from where they were, without a jump', () =>
		using(PRODUCTS, async (page) => {
			/** Where the name, what is under it and the number of a row are drawn. */
			const places = () => page.raw.evaluate(() => ['.t-table-name :is(a,button)>span', '.t-table-name>small', '.t-table-key'].map((one) => document.querySelector(`tbody ${one}`)!.getBoundingClientRect().left));
			/** The same in the first instant of the movement, and once it ends. */
			const moved = async (name: string) => {
				const first = await page.raw.evaluate(async (name) => {
					[...document.querySelectorAll<HTMLElement>('.t-table button')].find((one) => (one.getAttribute('aria-label') ?? one.textContent!.trim()) === name)!.click();
					await Promise.resolve();
					await new Promise((ready) => setTimeout(ready));
					const moving = document.getAnimations();
					for (const one of moving) one.pause(), (one.currentTime = 0);
					const places = ['.t-table-name :is(a,button)>span', '.t-table-name>small', '.t-table-key'].map((one) => document.querySelector(`tbody ${one}`)!.getBoundingClientRect().left);
					for (const one of moving) one.play();
					return places;
				}, name);
				await page.settled();
				return [first, await places()];
			};
			const rest = await places();
			const [starts, there] = await moved('Elegir varias');
			expect(starts).toEqual(rest.map((one) => expect.closeTo(one, 0)));
			// The checkbox and its space, at the left; the arrow that left, at the right
			expect(there).toEqual([rest[0] + 32, rest[1] + 32, rest[2] + 32].map((one) => expect.closeTo(one, 0)));
			const [leaves, back] = await moved('Listo');
			expect(leaves).toEqual(there.map((one) => expect.closeTo(one, 0)));
			expect(back).toEqual(rest);
		}));

	it('take their place at once with less motion', () =>
		using({ ...PRODUCTS, reducedMotion: true }, async (page) => {
			await button(page, 'Elegir varias').click();
			expect(await page.raw.evaluate(() => document.getAnimations().filter((one) => one.effect!.getComputedTiming().duration as number > 1).length)).toBe(0);
		}));
});
