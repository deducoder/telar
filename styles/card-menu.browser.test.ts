import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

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
	});
}
