import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('SecondLanguageList in a real browser', () => {
	it('starts the line of an error at the edge of its field, since the rows have no handle', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('SecondLanguageListFixture', { theme });
			try {
				const field = await page.rect('.t-rep-row:nth-of-type(2) > .t-input');
				const line = await page.rect('.t-rep > .t-help--error');
				expect(line.left, theme).toBe(field.left);
				expect(line.top, theme).toBeGreaterThan(field.bottom);
			} finally {
				await page.close();
			}
		}
	});
});
