import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/**
 * Comes back when the page has drawn two frames since the last event and has no transition left: a state comes a frame after its
 * event and what it changes starts a frame after that. Counted in frames of the page and not in time, so a page too busy to draw
 * them quickly only makes it wait longer.
 */
const settled = async (page: Page) => {
	await page.raw.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
	await page.raw.waitForFunction(atRest);
};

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
				await settled(page);
				expect(await lines(page), 'after a tap on the second row').toEqual([false, true, true]);
				await page.raw.tap(ROW(1));
				await settled(page);
				expect(await lines(page), 'after a tap on the first row').toEqual([false, true, true]);
				await page.raw.tap(SROW(2));
				await settled(page);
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

// The page is also kept busy at each frame, as a loaded machine does: its transitions start late and its frames come far apart
for (const [theme, busy] of behaviorThemes.flatMap((theme) => [0, 250].map((busy) => [theme, busy] as const))) {
	describe(`the mark of a pressed sortable row (${theme}, page busy ${busy} ms)`, () => {
		const open = (touch = false) => openFixture('SortableLinksFixture', { theme, touch, width: 360, height: 760, props: { plain: true }, busy });
		const SROW = '.t-srow:nth-of-type(2)';
		const LINK = `${SROW} .t-dl-row`;
		const GRIP = `${SROW} .t-grip`;
		const CLEAR = 'rgba(0, 0, 0, 0)';

		const paint = (page: Page, value: string) =>
			page.raw.evaluate((value) => {
				const probe = document.createElement('i');
				probe.style.background = value;
				document.querySelector('.telar')!.append(probe);
				const color = getComputedStyle(probe).backgroundColor;
				probe.remove();
				return color;
			}, value);
		const mark = (share: number) => `color-mix(in srgb, var(--text) ${share}%, transparent)`;

		/** What the row and its link paint, and whether the box of the row holds the box of the grip (the grip sits 4px out to the left by its own margin, an empty corner of its round box). */
		const seen = (page: Page) =>
			page.raw.evaluate(
				([row, link, grip]) => {
					const r = document.querySelector(row)!, l = document.querySelector(link)!, g = document.querySelector(grip)!;
					const rb = r.getBoundingClientRect(), gb = g.getBoundingClientRect();
					return {
						row: getComputedStyle(r).backgroundColor,
						link: getComputedStyle(l).backgroundColor,
						linkShadow: getComputedStyle(l).boxShadow,
						rowShadow: getComputedStyle(r).boxShadow,
						radius: getComputedStyle(r).borderTopLeftRadius,
						holdsGrip: rb.left <= gb.left + 4 && rb.right >= gb.right && rb.top <= gb.top && rb.bottom >= gb.bottom,
					};
				},
				[SROW, LINK, GRIP],
			);
		/** What the row and its link paint once the row paints `row` and its transition has ended: the state itself can come a frame after its event, and a transition starts a frame after the state. */
		const seenAs = async (page: Page, row: string) => {
			await expect
				.poll(
					async () => {
						await settled(page);
						return (await seen(page)).row;
					},
					// Only when to give up: each look takes the frames of a page that may be busy
					{ timeout: 15_000 }
				)
				.toBe(row);
			return seen(page);
		};
		const plainRadius = (page: Page) => page.raw.evaluate(() => getComputedStyle(document.querySelector('#links .t-dl-row')!).borderTopLeftRadius);

		it('paints the 12 % on the whole row while its link looks pressed, grip included', async () => {
			const page = await open();
			try {
				await page.evaluate(`document.querySelector('${LINK}').classList.add('is-active')`);
				const s = await seenAs(page, await paint(page, mark(12)));
				expect(s.holdsGrip).toBe(true);
				expect(s.radius).toBe(await plainRadius(page));
				expect(s.link).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});

		it('paints it while the mouse holds the link down', async () => {
			const page = await open();
			try {
				await page.raw.hover(LINK);
				await page.raw.mouse.down();
				const s = await seenAs(page, await paint(page, mark(12)));
				await page.raw.mouse.move(1, 1);
				await page.raw.mouse.up();
				expect(s.holdsGrip).toBe(true);
				expect(s.radius).toBe(await plainRadius(page));
				expect(s.link).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});

		it('paints it on a touch screen too, and leaves the row clear once the finger lifts (:hover stays on a phone)', async () => {
			// no browser here reports :active for a finger held down, so the pressed look is checked with its class
			const page = await open(true);
			try {
				await page.evaluate(`document.querySelector('${LINK}').classList.add('is-active')`);
				const s = await seenAs(page, await paint(page, mark(12)));
				expect(s.holdsGrip).toBe(true);
				expect(s.link).toBe(CLEAR);
				await page.evaluate(`document.querySelector('${LINK}').classList.remove('is-active')`);
				await page.raw.tap(LINK);
				const after = await seenAs(page, CLEAR);
				expect([after.row, after.link, after.rowShadow]).toEqual([CLEAR, CLEAR, 'none']);
			} finally {
				await page.close();
			}
		});

		it('paints the 6 % on the whole row while the mouse is over its link', async () => {
			const page = await open();
			try {
				await page.raw.hover(LINK);
				const s = await seenAs(page, await paint(page, mark(6)));
				expect(s.holdsGrip).toBe(true);
				expect(s.link).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});

		it('puts the ring of the keyboard focus on the whole row, not on its link', async () => {
			const page = await open();
			try {
				await page.raw.keyboard.press('Shift');
				await page.evaluate(`document.querySelector('${LINK}').focus({ focusVisible: true })`);
				await settled(page);
				const s = await seen(page);
				expect(s.rowShadow).not.toBe('none');
				expect(s.linkShadow).toBe('none');
				expect(s.holdsGrip).toBe(true);
				expect(s.radius).toBe(await plainRadius(page));
			} finally {
				await page.close();
			}
		});

		it('leaves the row plain when nothing touches it', async () => {
			const page = await open();
			try {
				const s = await seen(page);
				expect(s.row).toBe(CLEAR);
				expect(s.rowShadow).toBe('none');
			} finally {
				await page.close();
			}
		});
	});
}
