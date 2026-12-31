import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, frames, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const HIGH = { fill: '1', high: '500', lines: '30' };
const scroll = async (page: FixturePage, by: number) => {
	await page.raw.locator('.t-table-box').evaluate((box, by) => box.scrollTo(0, by), by);
	await frames(page);
	await page.settled();
};
/** What is seen of the line under the headers. */
const line = (page: FixturePage) => page.raw.locator('.t-table thead').evaluate((head) => getComputedStyle(head, '::after').opacity);

describe('a Table that fills its place', () => {
	it('scrolls its list in its own box, under a title and headers that stay', () =>
		using({ props: HIGH }, async (page) => {
			const at = async () => (await Promise.all(['.t-table-title', 'thead', 'tbody tr'].map((one) => boxes(page, one)))).map(([one]) => one.top);
			const [place] = await boxes(page, '#place');
			const [box] = await boxes(page, '.t-table-box');
			expect(box.bottom).toBe(place.bottom - 16);
			const [title, head, row] = await at();
			expect(await line(page)).toBe('0');
			await scroll(page, 300);
			expect(await at()).toEqual([title, head, row - 300]);
			expect(await line(page)).toBe('1');
			// A solid surface: no row is seen through the headers
			expect((await page.style('.t-table thead', ['background-color']))['background-color']).not.toMatch(/, 0\)|transparent/);
			await scroll(page, 0);
			expect(await line(page)).toBe('0');
		}));

	it('keeps the count and the actions of what is chosen where they were', () =>
		using({ props: { ...HIGH, choose: '', acts: '2' } }, async (page) => {
			await scroll(page, 600);
			const before = (await boxes(page, 'thead'))[0].top;
			await page.raw.locator('tbody .t-check').nth(10).check();
			await page.settled();
			expect((await boxes(page, 'thead'))[0].top).toBe(before);
			expect(await page.raw.locator('.t-table-box').evaluate((box) => box.scrollTop)).toBe(600);
			expect(await page.raw.getByRole('button', { name: 'Exportar' }).isVisible()).toBe(true);
			expect(await page.raw.locator('.t-table-many').innerText()).toBe('1 de 30 elegidos');
		}));

	it('leaves room for the bar of what is chosen in its own box, also when more rows come while it is there', () =>
		using({ ...PHONE, props: { ...HIGH, choose: '', acts: '2' } }, async (page) => {
			const only = (ids?: string) => page.raw.evaluate((ids) => (window as unknown as { only: (ids?: string) => void }).only(ids), ids);
			const room = async (part: string) => parseFloat((await page.style(part, ['padding-bottom']))['padding-bottom']);
			await only('p1 p2');
			await page.settled();
			await page.raw.getByRole('button', { name: 'Elegir varias' }).click();
			await page.raw.locator('tbody .t-check').first().check();
			await page.settled();
			await only();
			await expect.poll(() => room('.t-table-box')).toBeGreaterThan(60);
			expect(await room('#place')).toBe(16);
		}));

	it('is as high as its rows when they fit', () =>
		using({ props: { ...HIGH, lines: '2' } }, async (page) => {
			const [box] = await boxes(page, '.t-table-box');
			const last = (await boxes(page, 'tbody tr'))[1];
			expect(box.bottom - last.bottom).toBe(13);
		}));

	it('shows the row the keyboard reaches under the headers, not behind them', () =>
		using({ props: { ...HIGH, opens: '1' } }, async (page) => {
			await page.raw.locator('.t-table-open').nth(20).focus();
			await page.raw.locator('.t-table-open').nth(8).focus();
			await frames(page);
			const row = (await boxes(page, 'tbody tr'))[9];
			expect(row.top).toBeGreaterThanOrEqual((await boxes(page, 'thead'))[0].bottom);
		}));

	it('is a stop of the keyboard only when nothing in it is', () =>
		using({ props: { ...HIGH, opens: '1' } }, async (page) => {
			expect(await page.raw.locator('.t-table-box').getAttribute('tabindex')).toBeNull();
		}));

	it('has the surface of a group behind its headers', () =>
		using({ props: { fill: '1', high: '180', kind: 'group' } }, async (page) => {
			const color = async (one: string) => (await page.style(one, ['background-color']))['background-color'];
			expect(await color('.t-table thead')).toBe(await color('.t-table-box'));
			await scroll(page, 60);
			expect(await line(page)).toBe('1');
		}));

	it('goes with the page on a phone, as any other table', () =>
		using({ ...PHONE, props: { fill: '1', lines: '30', below: '600' } }, async (page) => {
			const [first] = await boxes(page, 'tbody tr');
			await page.raw.evaluate(() => scrollTo(0, 400));
			await frames(page);
			expect((await boxes(page, 'tbody tr'))[0].top).toBe(first.top - 400);
			await expect.poll(() => page.raw.getByRole('button', { name: 'Ir al inicio de Productos' }).isVisible()).toBe(true);
		}));

	it('reaches its last row in a narrow place that hides what does not fit', () =>
		using({ props: { ...HIGH, box: '500' } }, async (page) => {
			await scroll(page, 99999);
			const [place] = await boxes(page, '#place');
			expect((await boxes(page, 'tbody tr'))[29].bottom).toBeLessThanOrEqual(place.bottom - 16);
		}));

	it('does not cut its words in two when it is narrow', () =>
		using({ props: { ...HIGH, box: '660', status: '1', opens: '1', choose: '' } }, async (page) => {
			const cut = await page.raw.evaluate(() =>
				[...document.querySelectorAll('.t-table td:not(.t-table-name), .t-table .t-table-sort')].flatMap((cell) => {
					const words = document.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
					const out: string[] = [];
					while (words.nextNode()) {
						const text = words.currentNode as Text;
						for (const word of text.data.matchAll(/\S+/g)) {
							const range = document.createRange();
							range.setStart(text, word.index);
							range.setEnd(text, word.index + word[0].length);
							if (new Set([...range.getClientRects()].map((one) => Math.round(one.top))).size > 1) out.push(word[0]);
						}
					}
					return out;
				})
			);
			expect(cut).toEqual([]);
		}));
});
