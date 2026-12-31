import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness } from '../../../tests/browser/harness';
import { PHONE, boxes, past, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const EMPTY = { lines: '0', why: '1', status: '1', opens: '1', choose: '' };

describe('a Table with no rows', () => {
	it('says why under its headers, which sort nothing', () =>
		using({ props: EMPTY }, async (page) => {
			const table = page.raw.getByRole('table', { name: 'Productos' });
			for (const name of ['Producto', 'Precio', 'Estado']) expect(await table.getByRole('columnheader', { name, exact: true }).isVisible(), name).toBe(true);
			expect(await page.raw.locator('.t-table :is(.t-table-sort,.t-check,.t-iconbtn)').count()).toBe(0);
			const [names] = await boxes(page, 'thead');
			const [why] = await boxes(page, '.t-table-empty');
			const [whole] = await boxes(page, '.t-table');
			expect(why.top).toBe(names.bottom);
			expect([why.left, why.right]).toEqual([whole.left, whole.right]);
			expect(await page.raw.getByRole('button', { name: 'Agregar producto' }).isVisible()).toBe(true);
			// It is on the surface that its rows would have
			expect(await page.style('.t-table-empty', ['border-radius'])).toEqual({ 'border-radius': '16px' });
		}));

	it('has on a phone only its title over the reason', () =>
		using({ ...PHONE, props: EMPTY }, async (page) => {
			expect(await page.raw.locator('.t-table button:visible').allInnerTexts()).toEqual(['Agregar producto']);
			const [head] = await boxes(page, '.t-table-head');
			expect((await boxes(page, '.t-table-empty'))[0].top).toBe(head.bottom + 8);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
		}));

	it('says it inside the surface of a group, with no sum', () =>
		using({ props: { ...EMPTY, kind: 'group' } }, async (page) => {
			const [box] = await boxes(page, '.t-table-box');
			const [why] = await boxes(page, '.t-table-empty');
			expect(why.bottom).toBeLessThan(box.bottom);
			expect(await page.raw.locator('tfoot').count()).toBe(0);
		}));

	it('says nothing while the data is on its way', () =>
		using({ props: { ...EMPTY, loading: '1' } }, async (page) => {
			expect(await page.raw.locator('.t-table-empty').count()).toBe(0);
			await page.raw.locator('#arrive').click();
			expect(await page.raw.locator('.t-table-empty').count()).toBe(1);
		}));

	it('stays where it is as the page goes', () =>
		using({ ...PHONE, props: { ...EMPTY, below: '1200' } }, async (page) => {
			const [rest] = await boxes(page, '.t-table-head');
			await page.scrollTo(100);
			expect((await boxes(page, '.t-table-head'))[0].top).toBe(rest.top - 100);
			expect(await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-table-up')?.inert ?? true)).toBe(true);
		}));

	it('has its pills once its rows arrive', () =>
		using({ ...PHONE, props: { ...EMPTY, lines: '20', below: '900', acts: '3' } }, async (page) => {
			await page.raw.evaluate(() => (window as unknown as { empty: (now: boolean) => void }).empty(true));
			await page.raw.locator('.t-table-empty').waitFor();
			await page.raw.evaluate(() => (window as unknown as { empty: (now: boolean) => void }).empty(false));
			await page.raw.locator('.t-table-acts .t-iconbtn').first().waitFor();
			await past(page, 300);
			const [[pill], [acts]] = [await boxes(page, '.t-table-pill--end'), await boxes(page, '.t-table-acts')];
			expect(acts.width).toBeGreaterThan(80);
			expect(pill.width).toBeCloseTo(acts.width, 0);
		}));

	it('gives the focus to the reason when what was chosen was all there was', () =>
		using({ props: { ...EMPTY, lines: '2', choose: 'p1 p2', acts: '3' } }, async (page) => {
			await page.raw.getByRole('button', { name: 'Cambiar precio' }).click();
			await page.settled();
			expect(await page.raw.locator('.t-table-empty').evaluate((one) => one === document.activeElement)).toBe(true);
			expect(await page.raw.locator('.t-table-title').isVisible()).toBe(true);
		}));
});
