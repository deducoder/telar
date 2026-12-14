import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// The width of the text of an element, as if it had all the room it wanted
const natural = (selector: string) => `(() => { const e = document.querySelector('${selector}'); const r = document.createRange(); r.selectNodeContents(e); return [...r.getClientRects()].reduce((w, b) => Math.max(w, b.right), 0) - Math.min(...[...r.getClientRects()].map((b) => b.left)); })()`;

for (const theme of behaviorThemes) {
	describe(`an option with a text at its end (${theme})`, () => {
		const open = () => openFixture('ChoiceEndTextFixture', { theme, width: 390, height: 844 });

		it('shows the whole name and wraps the end text to its right, aligned right, when both do not fit', async () => {
			const page = await open();
			try {
				const name = await page.rect('#long > span:not(.x)');
				const end = await page.rect('#long > .x');
				const row = await page.rect('#long');
				const lineHeight = parseFloat((await page.style('#long > .x', ['lineHeight'])).lineHeight);
				expect(name.width).toBeGreaterThanOrEqual((await page.evaluate<number>(natural('#long > span:not(.x)'))) - 1);
				expect(end.left).toBeGreaterThanOrEqual(name.right);
				expect(end.right).toBeLessThanOrEqual(row.right);
				expect(end.height).toBeGreaterThanOrEqual(lineHeight * 2);
				expect((await page.style('#long > .x', ['textAlign'])).textAlign).toBe('right');
			} finally {
				await page.close();
			}
		});

		it('keeps an end text that fits in one line at the end, as before', async () => {
			const page = await open();
			try {
				const end = await page.rect('#short > .x');
				const row = await page.rect('#short');
				const lineHeight = parseFloat((await page.style('#short > .x', ['lineHeight'])).lineHeight);
				expect(Math.round(end.height)).toBe(lineHeight);
				expect(row.right - end.right).toBe(16);
			} finally {
				await page.close();
			}
		});
	});
}
