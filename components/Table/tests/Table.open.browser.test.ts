import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const row = (at: number) => `.t-table tbody tr:nth-child(${at})`;
/** The surface of a row once it has changed. */
const ground = async (page: FixturePage, at: number) => {
	await page.settled();
	return page.style(row(at), ['background-color', 'background-image']);
};

describe('a row of a Table that opens its detail', () => {
	it('is touched whole, from edge to edge, and has its arrow at the end', () =>
		using({ props: { opens: '1' } }, async (page) => {
			const [first] = await boxes(page, row(1));
			const touched = (x: number, y: number) => page.raw.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'), [x, y]);
			for (const x of [first.left + 12, (first.left + first.right) / 2, first.right - 12]) for (const y of [first.top + 3, first.bottom - 3]) expect(await touched(x, y)).toBe('#p1');
			const [arrow] = await boxes(page, `${row(1)} .t-table-open>.t-ico`);
			expect([arrow.width, first.right - arrow.right, (arrow.top + arrow.bottom) / 2]).toEqual([20, 20, (first.top + first.bottom) / 2]);
			// It never reaches the last column, whose header has the same room at its right
			const [value] = await boxes(page, `${row(1)} .t-table-num`);
			const [head] = await boxes(page, 'th.t-table-num');
			expect(arrow.left - value.right).toBeGreaterThanOrEqual(16);
			expect(value.right).toBe(head.right);
			await page.raw.mouse.click(first.right - 100, first.top + 6);
			await expect.poll(() => new URL(page.raw.url()).hash).toBe('#p1');
		}));

	it('answers to a pointer, and one that opens nothing does not', () =>
		using({ props: { opens: '1' } }, async (page) => {
			const rest = await ground(page, 1);
			expect(await page.raw.locator(`${row(2)} .t-table-open`).count()).toBe(0);
			for (const [at, changes] of [[1, true], [2, false]] as const) {
				await page.raw.locator(row(at)).hover();
				expect((await ground(page, at))['background-color'] !== rest['background-color'], `row ${at}`).toBe(changes);
			}
			await page.raw.locator(row(1)).hover();
			const hover = await ground(page, 1);
			await page.raw.mouse.down();
			expect(await ground(page, 1)).not.toEqual(hover);
			await page.raw.mouse.up();
		}));

	it('hides the lines at both sides of the one that is pointed at, pressed or focused, in a group', () =>
		using({ props: { opens: '1', kind: 'group' } }, async (page) => {
			const drawn = () => page.raw.evaluate(() => [...document.querySelectorAll('.t-table :is(tbody,tfoot) tr')].map((one) => getComputedStyle(one).backgroundImage !== 'none'));
			expect(await drawn()).toEqual([true, true, true, true]);
			// First, as Safari shows no focus given after a pointer
			await page.raw.locator(`${row(1)} a`).focus();
			await page.raw.keyboard.press('Shift');
			expect(await drawn()).toEqual([false, false, true, true]);
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await page.raw.locator(row(1)).hover();
			expect(await drawn()).toEqual([false, false, true, true]);
			// The last one hides the line of the total
			await page.raw.locator(row(3)).hover();
			expect(await drawn()).toEqual([true, true, false, false]);
			await page.raw.mouse.down();
			expect(await drawn()).toEqual([true, true, false, false]);
			await page.raw.mouse.up();
			// One that opens nothing keeps its lines
			await page.raw.locator(row(2)).hover();
			expect(await drawn()).toEqual([true, true, true, true]);
		}));

	it('hides them with a finger too, which presses with nothing pointed at', () =>
		using({ touch: true, props: { opens: '1', kind: 'group' } }, async (page) => {
			const drawn = () => page.raw.evaluate(() => [...document.querySelectorAll('.t-table :is(tbody,tfoot) tr')].map((one) => getComputedStyle(one).backgroundImage !== 'none'));
			await page.raw.locator(row(3)).hover();
			expect(await drawn()).toEqual([true, true, true, true]);
			await page.raw.mouse.down();
			expect(await drawn()).toEqual([true, true, false, false]);
			await page.raw.mouse.up();
		}));

	it('draws the lines of a group as the ones of a List', () =>
		using({ props: { opens: '1', kind: 'group' } }, async (page) => {
			const [mine, list] = await page.raw.evaluate(() => {
				document.querySelector('.telar')!.insertAdjacentHTML('beforeend', '<div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#a"><span>A</span></a><a class="t-dl-row" id="as" href="#b"><span>B</span></a></div></div>');
				return ['.t-table tbody tr:nth-child(2)', '#as'].map((one) => {
					const { backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat } = getComputedStyle(document.querySelector(one)!);
					return { backgroundImage, backgroundSize, backgroundPosition, backgroundRepeat };
				});
			});
			expect(list.backgroundImage).not.toBe('none');
			expect(mine).toEqual(list);
		}));

	it('shows the focus on the whole row', () =>
		using({ props: { opens: '1' } }, async (page) => {
			await page.raw.locator(`${row(1)} a`).focus();
			await page.raw.keyboard.press('Shift');
			const ring = await page.raw.evaluate((row) => {
				const link = document.querySelector(`${row} a`)!;
				const { outlineStyle, outlineWidth, width, height } = getComputedStyle(link, '::after');
				return { outlineStyle, outlineWidth, width: parseFloat(width), height: parseFloat(height) };
			}, row(1));
			const [box] = await boxes(page, row(1));
			expect(ring.outlineStyle).toBe('solid');
			expect(ring.width).toBeCloseTo(box.width, 1);
			expect(ring.height).toBeCloseTo(box.height, 1);
		}));

	it.each([['with a link', { opens: '1', heard: '1' }, 'link'], ['with none', { heard: '1' }, 'button']] as const)('lets the product open it by itself, %s', (_, props, role) =>
		using({ props }, async (page) => {
			const address = page.raw.url();
			await page.raw.getByRole(role, { name: 'Libreta cosida' }).click();
			expect(await page.attribute('.telar', 'data-said')).toBe('Libreta cosida');
			expect(page.raw.url()).toBe(address);
			// A link opened in another tab stays a link
			if (role === 'link') {
				await page.raw.getByRole(role, { name: 'Taza de barro' }).click({ modifiers: ['ControlOrMeta'] });
				expect(await page.attribute('.telar', 'data-said')).toBe('Libreta cosida');
			}
		})
	);

	it('marks the one that is open, and a screen reader hears it', () =>
		using({ props: { opens: '1', current: 'p3' } }, async (page) => {
			expect(await page.raw.locator('.t-table [aria-current="true"]').innerText()).toBe('Libreta cosida');
			expect((await ground(page, 3))['background-color']).not.toBe((await ground(page, 1))['background-color']);
		}));

	it('says its state with the symbol alone, whose name is heard', () =>
		using({ props: { opens: '1', status: '1' } }, async (page) => {
			expect(await page.raw.locator(row(1)).getByRole('img', { name: 'Disponible' }).count()).toBe(1);
			const [badge] = await boxes(page, `${row(1)} .t-badge`);
			const [head] = await boxes(page, 'th.t-table-state');
			expect((badge.left + badge.right) / 2).toBeCloseTo((head.left + head.right) / 2, 0);
		}));
});
