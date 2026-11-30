import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('OptionalList in a real browser', () => {
	for (const theme of behaviorThemes) {
		it(`has a head of 44 across the whole width that folds and opens, and a chevron that turns 180 in 200 ms (${theme})`, async () => {
			const page = await openFixture('OptionalListFixture', { theme, props: { folded: '1' } });
			try {
				const head = await page.rect('.t-disc');
				const box = await page.rect('.t-disc-s');
				expect(head.height).toBeGreaterThanOrEqual(44);
				expect(Math.round(head.width)).toBeGreaterThanOrEqual(Math.round(box.width));
				expect(await page.style('.t-disc-i svg', ['transitionDuration'])).toEqual({ transitionDuration: '0.2s' });
				// A tap on the far left of the head, over the title, opens it
				await page.raw.mouse.click(head.left + 4, head.top + head.height / 2);
				expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('true');
				await page.raw.waitForTimeout(260);
				expect(await page.style('.t-disc-i svg', ['transform'])).toEqual({ transform: 'matrix(-1, 0, 0, -1, 0, 0)' });
				await page.raw.mouse.click(head.left + head.width - 4, head.top + head.height / 2);
				expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('false');
			} finally {
				await page.close();
			}
		});
	}

	it('starts open without folded', async () => {
		const page = await openFixture('OptionalListFixture');
		try {
			expect(await page.attribute('.t-disc', 'aria-expanded')).toBe('true');
		} finally {
			await page.close();
		}
	});
});
