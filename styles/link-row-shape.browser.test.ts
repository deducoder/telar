import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const PLAIN = '#links';
const SORTABLE = '.t-group:has(.t-srow)';

/** The room between the shape of a row and the edge of its group, and the two corners. */
const shape = (page: Page, group: string, which: 'first' | 'last') =>
	page.evaluate<{ top: number; bottom: number; right: number; left: number; outer: number; inner: number }>(`(() => {
		const box = document.querySelector('${group}');
		const rows = box.querySelectorAll('.t-dl-row');
		const row = rows[${which === 'first' ? 0 : 'rows.length - 1'}];
		const o = box.getBoundingClientRect(), r = row.getBoundingClientRect();
		return { top: r.top - o.top, bottom: o.bottom - r.bottom, left: r.left - o.left, right: o.right - r.right,
			outer: parseFloat(getComputedStyle(box).borderTopLeftRadius), inner: parseFloat(getComputedStyle(row).borderTopLeftRadius) };
	})()`);

for (const theme of behaviorThemes) {
	describe(`shape of a touched link row (${theme})`, () => {
		const open = () => openFixture('SortableLinksFixture', { theme, width: 360, height: 760, props: { plain: true } });

		it('leaves the same room above the first row, below the last one and at their sides, with corners that follow the group', async () => {
			const page = await open();
			try {
				const first = await shape(page, PLAIN, 'first');
				const last = await shape(page, PLAIN, 'last');
				expect([first.top, first.left, first.right]).toEqual([8, 8, 8]);
				expect([last.bottom, last.left, last.right]).toEqual([8, 8, 8]);
				expect(first.inner).toBe(first.outer - first.top);
				expect((await shape(page, SORTABLE, 'first')).top).toBe(8);
				expect((await shape(page, SORTABLE, 'first')).right).toBe(8);
				expect((await shape(page, SORTABLE, 'last')).bottom).toBe(8);
			} finally {
				await page.close();
			}
		});

		it('leaves a group of data, which is not touched, as it was', async () => {
			const page = await open();
			try {
				const padding = await page.evaluate<string>(`getComputedStyle(document.querySelector('#data')).padding`);
				expect(padding).toBe('4px 8px');
			} finally {
				await page.close();
			}
		});
	});
}
