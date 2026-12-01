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

for (const theme of behaviorThemes) {
	describe(`shape of a touched sortable row (${theme})`, () => {
		const open = (touch = false) => openFixture('SortableLinksFixture', { theme, touch, width: 360, height: 760, props: { plain: true } });
		const ROW = (n: number) => `.t-srow:nth-of-type(${n}) .t-dl-row`;

		/** Which rows that sort draw the line above them. */
		const lines = (page: Page) =>
			page.evaluate<boolean[]>(`[...document.querySelectorAll('.t-srow')].map((row) => getComputedStyle(row).backgroundImage !== 'none')`);

		/** From the edge of the shape of a row to where its text starts. */
		const room = (page: Page, row: string) =>
			page.evaluate<number>(`(() => {
				const row = document.querySelector('${row}');
				const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
				let node;
				while ((node = walker.nextNode()) && !node.textContent.trim());
				const range = document.createRange();
				range.selectNodeContents(node);
				return range.getBoundingClientRect().left - row.getBoundingClientRect().left;
			})()`);

		it('keeps the same room before its text as a row with no handle', async () => {
			const page = await open();
			try {
				const plain = await room(page, '#links .t-dl-row');
				expect(plain).toBe(8);
				for (const n of [1, 2, 3]) expect(await room(page, ROW(n))).toBe(plain);
			} finally {
				await page.close();
			}
		});

		it('hides the lines above and below the row that is pressed, hovered or focused from the keyboard', async () => {
			const page = await open();
			try {
				await page.raw.waitForSelector(ROW(3));
				expect(await lines(page)).toEqual([false, true, true]);
				await page.raw.hover(ROW(2));
				expect(await lines(page)).toEqual([false, false, false]);
				await page.raw.hover(ROW(1));
				expect(await lines(page)).toEqual([false, false, true]);
				await page.raw.mouse.down();
				expect(await lines(page)).toEqual([false, false, true]);
				await page.raw.mouse.move(1, 1);
				await page.raw.mouse.up();
				await page.evaluate(`document.activeElement.blur()`);
				expect(await lines(page)).toEqual([false, true, true]);
				await page.evaluate(`document.querySelector('${ROW(3)}').classList.add('is-active')`);
				expect(await lines(page)).toEqual([false, true, false]);
				await page.evaluate(`document.querySelector('${ROW(3)}').classList.remove('is-active')`);
				await page.raw.keyboard.press('Shift');
				await page.evaluate(`document.querySelector('${ROW(2)}').focus({ focusVisible: true })`);
				expect(await lines(page)).toEqual([false, false, false]);
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`the lines of a plain link row (${theme})`, () => {
		const open = (touch: boolean) => openFixture('SortableLinksFixture', { theme, touch, width: 360, height: 760, props: { plain: true } });
		const ROW = (n: number) => `#links .t-dl-row:nth-of-type(${n})`;
		const SROW = (n: number) => `.t-srow:nth-of-type(${n}) .t-dl-row`;

		/** Which plain rows draw the line above them. */
		const lines = (page: Page) =>
			page.evaluate<boolean[]>(`[...document.querySelectorAll('#links .t-dl-row')].map((row) => getComputedStyle(row).backgroundImage !== 'none')`);
		const slines = (page: Page) =>
			page.evaluate<boolean[]>(`[...document.querySelectorAll('.t-srow')].map((row) => getComputedStyle(row).backgroundImage !== 'none')`);

		it('come back when the finger lifts: :hover stays on the touched row of a phone, and it must not hide them', async () => {
			const page = await open(true);
			try {
				await page.raw.waitForSelector(SROW(3));
				expect(await lines(page)).toEqual([false, true, true]);
				await page.raw.tap(ROW(2));
				await page.raw.waitForTimeout(250);
				expect(await lines(page), 'after a tap on the second row').toEqual([false, true, true]);
				await page.raw.tap(ROW(1));
				await page.raw.waitForTimeout(250);
				expect(await lines(page), 'after a tap on the first row').toEqual([false, true, true]);
				await page.raw.tap(SROW(2));
				await page.raw.waitForTimeout(250);
				expect(await slines(page), 'after a tap on a row that sorts').toEqual([false, true, true]);
			} finally {
				await page.close();
			}
		});

		it('hide next to the row that the mouse is over, as they did', async () => {
			const page = await open(false);
			try {
				await page.raw.hover(ROW(2));
				expect(await lines(page)).toEqual([false, false, false]);
				await page.raw.hover(ROW(1));
				expect(await lines(page)).toEqual([false, false, true]);
				await page.raw.mouse.down();
				expect(await lines(page)).toEqual([false, false, true]);
				await page.raw.mouse.move(1, 1);
				await page.raw.mouse.up();
				await page.evaluate(`document.activeElement.blur()`);
				expect(await lines(page)).toEqual([false, true, true]);
			} finally {
				await page.close();
			}
		});
	});
}
