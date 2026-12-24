import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

for (const theme of behaviorThemes) {
	describe(`the decisions of a detail sheet (${theme})`, () => {
		it('puts two decisions at the end of the content in two columns, the secondary at the left, inside what scrolls', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const secondary = await page.rect('.t-sidepanel-acts > .t-btn--secondary');
				const primary = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				const body = await page.rect('.t-sheet .body');
				expect(Math.round(secondary.top)).toBe(Math.round(primary.top));
				expect(secondary.right).toBeLessThan(primary.left);
				expect(Math.round(secondary.width)).toBe(Math.round(primary.width));
				// 8 between the columns, and the two fill the 16 margins of the sheet.
				expect(Math.round(primary.left - secondary.right)).toBe(8);
				expect(Math.round(secondary.left - body.left)).toBe(16);
				expect(Math.round(body.right - primary.right)).toBe(16);
				// They live in the body that scrolls, after the content: nothing is fixed at the bottom of the sheet.
				expect(await page.evaluate(() => !!document.querySelector('.t-sheet .body > .t-sidepanel-acts'))).toBe(true);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.lastElementChild!.classList.contains('t-sidepanel-acts'))).toBe(true);
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet > .t-btn, .t-sheet > form > .t-btn').length)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('stacks two decisions at full width with the primary on top when a label does not fit in half the row', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { labels: 'long' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const secondary = await page.rect('.t-sidepanel-acts > .t-btn--secondary');
				const primary = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				const body = await page.rect('.t-sheet .body');
				for (const decision of [secondary, primary]) {
					expect(Math.round(decision.left - body.left)).toBe(16);
					expect(Math.round(body.right - decision.right)).toBe(16);
				}
				expect(Math.round(secondary.top - primary.bottom)).toBe(8);
				// Each label is whole: nothing is cut.
				expect(await page.evaluate(() => [...document.querySelectorAll('.t-sidepanel-acts > .t-btn')].every((b) => b.scrollWidth <= b.clientWidth))).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('puts a single decision at the end of the content across the whole width', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { acts: 'one' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const only = await page.rect('.t-sidepanel-acts > .t-btn');
				const body = await page.rect('.t-sheet .body');
				expect(Math.round(only.width)).toBe(Math.round(body.width - 32));
				expect(Math.round(only.left - body.left)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it('puts its status in the head, under the title and before the time, and frames its content with 24 above and before the decisions', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const read = await page.evaluate(() => {
					const sheet = document.querySelector('.t-sheet')!;
					const sub = sheet.querySelector('.t-sheet-head .t-sheet-sub');
					const head = sheet.querySelector('.t-sheet-head')!.getBoundingClientRect();
					// The blocks of the product keep their own margins: the space is measured from their margin box.
					const margin = (one: Element, side: 'marginTop' | 'marginBottom') => parseFloat(getComputedStyle(one)[side]);
					const firstBlock = sheet.querySelector('.body')!.firstElementChild!;
					const first = firstBlock.getBoundingClientRect().top - margin(firstBlock, 'marginTop');
					const acts = sheet.querySelector('.t-sidepanel-acts')!;
					const last = acts.previousElementSibling!;
					return {
						detail: sheet.classList.contains('t-sheet--detail'),
						line: sub ? [...sub.children].map((one) => one.textContent!.trim()) : [],
						inBody: sheet.querySelectorAll('.body .t-badge').length,
						head: Math.round(first - head.bottom),
						decide: Math.round(acts.querySelector('.t-btn')!.getBoundingClientRect().top - last.getBoundingClientRect().bottom - margin(last, 'marginBottom'))
					};
				});
				expect(read).toEqual({ detail: true, line: ['Needs attention', '', '10:43'], inBody: 0, head: 24, decide: 24 });
			} finally {
				await page.close();
			}
		});

		it('shows only the time in the head, with no separator dot, when its status draws nothing', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { badge: 'no' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				expect(await page.evaluate(() => (document.querySelector('.t-sheet-head .t-sheet-sub') as HTMLElement).innerText.trim())).toBe('10:43');
			} finally {
				await page.close();
			}
		});

		it('leaves the status alone on its line and the time below when they do not fit one', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { time: 'In person · 10:42 · 12 min ago' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const read = await page.evaluate(() => {
					const line = document.querySelector('.t-sheet-head .t-sheet-sub')!;
					const badge = line.querySelector(':scope > .t-badge')!.getBoundingClientRect();
					const rest = line.querySelector(':scope > span:last-child')!;
					return { height: line.getBoundingClientRect().height, below: rest.getBoundingClientRect().top - badge.top, rest: rest.textContent };
				});
				expect(read).toEqual({ height: 36, below: 18, rest: 'In person · 10:42 · 12 min ago' });
				// Read aloud it is the status and the time: the dot between them is only drawn.
				const heard = (await page.raw.locator('.t-sheet-head .t-sheet-sub').ariaSnapshot()).replace(/\s+/g, ' ');
				expect(heard).toMatch(/Needs attention.*In person/);
				expect(heard).not.toMatch(/·\s*In person/);
			} finally {
				await page.close();
			}
		});

		it('starts no line with a dot when the time does not fit even a line of its own', async () => {
			const long = 'At the branch · 10:42 · 12 min ago · 10:54 · counter 4 · 11:02 · table 12';
			for (const width of [320, 340, 360, 390]) {
				const page = await openFixture('SidePanelFixture', { ...phone, width, theme, props: { time: long } });
				try {
					await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
					const starts = await page.evaluate(() => {
						const rest = document.querySelector('.t-sheet-head .t-sheet-sub > span:last-child')!;
						const walker = document.createTreeWalker(rest, NodeFilter.SHOW_TEXT);
						const range = document.createRange();
						const lines = new Map<number, string>();
						for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
							for (let at = 0; at < node.data.length; at++) {
								if (!node.data[at].trim()) continue;
								range.setStart(node, at);
								range.setEnd(node, at + 1);
								const box = range.getBoundingClientRect();
								const line = Math.floor((box.top + box.height / 2 - rest.getBoundingClientRect().top) / 18);
								if (!lines.has(line)) lines.set(line, node.data[at]);
							}
						}
						return [...lines.values()];
					});
					expect(starts.length, `${width}`).toBeGreaterThan(1);
					expect(starts, `${width}`).not.toContain('·');
				} finally {
					await page.close();
				}
			}
		});

		it('ends the content with no buttons when there are no decisions', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { acts: 'none' } });
			try {
				await page.raw.waitForSelector('.t-sheet .body');
				expect(await page.evaluate(() => document.querySelectorAll('.t-sheet .t-btn, .t-sheet .t-sidepanel-acts').length)).toBe(0);
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.lastElementChild!.textContent)).toBe('Body');
			} finally {
				await page.close();
			}
		});

		it('scrolls the decisions with a long content: they are below the fold first and in view at the end, and the sheet expands like any sheet', async () => {
			const page = await openFixture('SidePanelFixture', { ...phone, theme, props: { lines: '40' } });
			try {
				await page.raw.waitForSelector('.t-sheet .t-sidepanel-acts');
				const sheet = await page.rect('.t-sheet');
				const before = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				expect(before.top).toBeGreaterThan(sheet.bottom);
				// Pulling the head up expands it, as any sheet; the decisions are still after the content.
				const head = await page.rect('.t-sheet .t-sheet-head h4');
				const x = head.left + head.width / 2;
				await page.swipe({ x, y: head.top + 4 }, { x, y: head.top - 140 });
				await page.raw.waitForFunction(() => {
					const el = document.querySelector('.t-sheet')!;
					return el.classList.contains('t-sheet--full') && el.getAnimations().length === 0 && Math.abs(el.getBoundingClientRect().top - 24) < 1;
				});
				await page.evaluate(() => (document.querySelector('.t-sheet .body')!.scrollTop = 99999));
				const full = await page.rect('.t-sheet');
				const after = await page.rect('.t-sidepanel-acts > .t-btn--primary');
				expect(after.bottom).toBeLessThanOrEqual(full.bottom);
				expect(after.top).toBeGreaterThan(full.top);
				// What the sheet itself puts at the bottom of the screen is its own margin, not a button.
				expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a detail sheet while a decision runs', () => {
	const present = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => !!document.querySelector('.t-sheet'));

	it('is closed by its X, by Escape and by a swipe down when nothing runs', async () => {
		const byX = await openFixture('SidePanelFixture', phone);
		const byKey = await openFixture('SidePanelFixture', phone);
		const bySwipe = await openFixture('SidePanelFixture', phone);
		try {
			await byX.raw.click('.t-sheet [aria-label="Close"]');
			await byX.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			await byKey.raw.waitForSelector('.t-sheet');
			await byKey.raw.keyboard.press('Escape');
			await byKey.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			const head = await bySwipe.rect('.t-sheet .t-sheet-head h4');
			await bySwipe.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
			await bySwipe.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
		} finally {
			await byX.close();
			await byKey.close();
			await bySwipe.close();
		}
	});

	it('ignores its X, Escape and a swipe down while busy, and marks the X as disabled', async () => {
		const page = await openFixture('SidePanelFixture', { ...phone, props: { busy: '1' } });
		try {
			await page.raw.waitForSelector('.t-sheet');
			expect(await page.attribute('.t-sheet [aria-label="Close"]', 'aria-disabled')).toBe('true');
			await page.raw.click('.t-sheet [aria-label="Close"]', { force: true });
			await page.raw.keyboard.press('Escape');
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
			await page.raw.waitForTimeout(600);
			expect(await present(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('does not close the view dialog of a tablet by its X or Escape while busy', async () => {
		const page = await openFixture('SidePanelFixture', { width: 768, height: 1024, touch: true, props: { busy: '1', view: 'dialog' } });
		try {
			await page.raw.waitForSelector('.t-dialog--view');
			await page.raw.click('.t-dialog--view [aria-label="Close"]', { force: true });
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForTimeout(600);
			expect(await page.evaluate(() => !!document.querySelector('.t-dialog--view'))).toBe(true);
		} finally {
			await page.close();
		}
	});
});
