import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`a menu in a card head (${theme})`, () => {
		it('sits in the corner as a 40 px icon button and leaves the title its width', async () => {
			const page = await openFixture('CardMenuFixture', { theme, width: 390, height: 400 });
			try {
				const head = await page.rect('#head');
				const title = await page.rect('#title');
				const trigger = await page.rect('#head button');
				expect(Math.round(trigger.width)).toBe(40);
				expect(Math.round(trigger.height)).toBe(40);
				// margin:-6px -10px 0 0 pushes it 10 px past the head's right edge and 6 px above its top.
				expect(Math.round(trigger.right)).toBe(Math.round(head.right + 10));
				expect(Math.round(trigger.top)).toBe(Math.round(head.top - 6));
				// The title takes the rest of the row, not half of it.
				expect(Math.round(title.right)).toBeLessThanOrEqual(Math.round(trigger.left));
				expect(Math.round(title.width)).toBeGreaterThan(200);
			} finally {
				await page.close();
			}
		});

		it('leaves a card of a fixed height written without t-card-clip as it was: its parts in place and everything cut at its edge', async () => {
			const page = await openFixture('CardCutFixture', { theme, width: 390, height: 1400 });
			try {
				const card = await page.rect('#old');
				const head = await page.rect('#old .t-card-head');
				const sum = await page.rect('#old .t-card-sum');
				const foot = await page.rect('#old .t-card-foot');
				const help = await page.rect('#old .t-help');
				expect((await page.style('#old', ['overflow'])).overflow).toBe('hidden');
				expect(card.height).toBe(252);
				expect(head.top - card.top).toBe(20);
				// The summary is one line, 16 under the head
				expect([sum.top - head.bottom, sum.height]).toEqual([16, 22]);
				// The foot sits at the bottom, 40 high, and its help takes its whole width
				expect([card.bottom - foot.bottom, foot.height, help.width]).toEqual([20, 40, foot.width]);
				const last = await page.rect('#old [role="menuitem"]:last-of-type');
				expect(last.top, 'the menu is taller than the card').toBeGreaterThan(card.bottom);
				expect(await page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('[role="menuitem"]') ?? null, { x: last.left + 8, y: last.top + last.height / 2 })).toBeNull();
			} finally {
				await page.close();
			}
		});

		it('shows whole the menu of a card of a fixed height written with t-card-clip, which cuts what does not fit and paints nothing', async () => {
			for (const mode of [theme, 'dark'] as const) {
				const page = await openFixture('CardCutFixture', { theme: mode, width: 390, height: 1400 });
				try {
					const card = await page.rect('#hand');
					const found = await page.raw.evaluate(() =>
						[...document.querySelectorAll('#hand [role="menuitem"]')].filter((item) => {
							const { left, top, width, height } = item.getBoundingClientRect();
							return item.contains(document.elementFromPoint(left + width / 2, top + height / 2));
						}).length
					);
					expect([card.height, found], mode).toEqual([252, 6]);
					expect(await page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('#hand') != null, { x: card.left + 40, y: card.bottom + 2 }), mode).toBe(false);
					expect((await page.style('#hand > .t-card-clip', ['backgroundColor'])).backgroundColor, mode).toBe('rgba(0, 0, 0, 0)');
					const [head, sum, foot, help] = await Promise.all(['.t-card-head', '.t-card-sum', '.t-card-foot', '.t-help'].map((part) => page.rect(`#hand ${part}`)));
					// Its parts keep their place: the same as without t-card-clip
					expect([head.top - card.top, sum.top - head.bottom, sum.height, card.bottom - foot.bottom, foot.height, help.width], mode).toEqual([20, 16, 22, 20, 40, foot.width]);
				} finally {
					await page.close();
				}
			}
		});

		it('draws the menu of a card written with t-card-clip over the card right under it and its options button', async () => {
			const page = await openFixture('CardStackFixture', { theme, width: 390, height: 900, props: { kind: 'hand' } });
			try {
				const [first, second] = [await page.rect('#first article'), await page.rect('#next article')];
				expect(second.top - first.bottom).toBe(12);
				const button = await page.rect('#next .t-card-head button');
				const found = await page.raw.evaluate(({ x, y }) => {
					const mine = (element: Element | null) => element?.closest('#first [role="menuitem"]')?.textContent ?? element?.closest('#first .t-menu')?.getAttribute('role');
					const items = [...document.querySelectorAll('#first [role="menuitem"]')].filter((item) => {
						const { left, width, top, bottom } = item.getBoundingClientRect();
						return [top + 2, (top + bottom) / 2, bottom - 2].every((at) => item.contains(document.elementFromPoint(left + width / 2, at)));
					});
					return [items.length, mine(document.elementFromPoint(x, y)) != null];
				}, { x: button.left + button.width / 2, y: button.top + button.height / 2 });
				expect(found).toEqual([6, true]);
			} finally {
				await page.close();
			}
		});

		it('gives the help of a foot with an action the same boxes with and without t-card-clip: on its own row, whole', async () => {
			const page = await openFixture('CardStackFixture', { theme, width: 390, height: 900, props: { kind: 'foot' } });
			try {
				const boxes = async (card: string) => {
					const of = await page.rect(card);
					const parts = await Promise.all(['.t-card-foot', '.t-btn', '.t-help'].map((part) => page.rect(`${card} ${part}`)));
					return parts.map((box) => [box.left - of.left, box.top - of.top, box.width, box.height]);
				};
				const [bare, wrapped] = [await boxes('#bare'), await boxes('#wrapped')];
				expect(wrapped).toEqual(bare);
				const [foot, button, help] = wrapped;
				expect(help[2], 'as wide as its foot').toBe(foot[2]);
				expect(help[1]).toBeGreaterThanOrEqual(button[1] + button[3]);
			} finally {
				await page.close();
			}
		});
	});
}
