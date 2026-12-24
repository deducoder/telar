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
	});
}
