import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('copy button of the code display', () => {
	for (const theme of behaviorThemes) {
		it(`looks 40 px and takes a touch within 44 px (${theme})`, async () => {
			const page = await openFixture('CodeFixture', { theme, touch: true });
			try {
				const box = await page.rect('.t-code-v > .t-iconbtn');
				expect([box.width, box.height]).toEqual([40, 40]);
				const hit = (x: number, y: number) =>
					page.evaluate(
						`(() => { const hit = document.elementFromPoint(${x}, ${y}); return !!hit?.closest('.t-code-v > .t-iconbtn'); })()`
					);
				// 1.5 px outside each edge is inside the 44 px square around the 40 px button.
				const middle = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
				expect(await hit(box.left - 1.5, middle.y)).toBe(true);
				expect(await hit(box.right + 1.5, middle.y)).toBe(true);
				expect(await hit(middle.x, box.top - 1.5)).toBe(true);
				expect(await hit(middle.x, box.bottom + 1.5)).toBe(true);
				// And not beyond it.
				expect(await hit(box.left - 4, middle.y)).toBe(false);
			} finally {
				await page.close();
			}
		});
	}
});
