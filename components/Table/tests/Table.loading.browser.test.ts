import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';
import { PHONE, boxes, using } from '../../../tests/browser/table';

afterAll(closeHarness);

const arrive = (page: FixturePage) => page.raw.locator('#arrive').click();
/** What is there before the data and after it. */
const kept = async (page: FixturePage) => ({
	head: await boxes(page, '.t-table-head :is(.t-table-title,.t-table-count,.t-iconbtn)'),
	names: await boxes(page, 'thead :is(.t-table-sort,.t-check)'),
	rows: (await boxes(page, 'tbody tr')).slice(0, 3)
});

describe('a Table whose data has not arrived', () => {
	it.each([
		['a computer', {}, {}],
		['a phone', PHONE, {}],
		['a group', {}, { kind: 'group' }],
		['a group on a phone', PHONE, { kind: 'group' }]
	])('moves nothing when the data arrives, in %s', (_, size, props) =>
		using({ ...size, props: { loading: '1', status: '1', opens: '1', choose: '', ...props } }, async (page) => {
			const before = await kept(page);
			expect(before.rows).toHaveLength(3);
			await arrive(page);
			await page.settled();
			expect(await kept(page)).toEqual(before);
		})
	);

	it('draws in each row of a phone only its name, the line under it, its number and its state', () =>
		using({ ...PHONE, props: { loading: '1', status: '1', opens: '1' } }, async (page) => {
			const forms = (await boxes(page, 'tbody tr:first-child .t-skel')).filter((one) => one.width > 1);
			const [row] = await boxes(page, 'tbody tr:first-child');
			const seen = await page.raw.evaluate(() => [...document.querySelectorAll('tbody tr:first-child .t-skel')].filter((one) => one.closest('td')!.getBoundingClientRect().width > 1).length);
			expect(seen).toBe(4);
			// Each line is as far from the other as the texts are
			expect(forms[1].top - forms[0].bottom).toBe(9);
			for (const one of forms) expect(one.right).toBeLessThanOrEqual(row.right);
		}));

	it('chooses nothing until there is something to choose', () =>
		using({ props: { loading: '1', choose: '' } }, async (page) => {
			const all = page.raw.locator('thead .t-check');
			expect(await all.isDisabled()).toBe(true);
			await arrive(page);
			expect(await all.isDisabled()).toBe(false);
			await page.raw.setViewportSize({ width: 390, height: 844 });
			expect(await page.raw.getByRole('button', { name: 'Elegir varias' }).isDisabled()).toBe(false);
		}));
});
