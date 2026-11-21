import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('MultiChoice in a real browser', () => {
	it('shows the chosen names and the count in one two-line row, in light and dark', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openFixture('MultiChoiceFixture', { theme });
			try {
				expect(await page.raw.locator('.t-dl-row b').textContent(), theme).toBe('Dos, Cinco');
				expect(await page.raw.locator('.t-dl-row small').textContent(), theme).toBe('2 of 9');
				const row = await page.rect('.t-dl-row');
				expect(row.height, theme).toBeGreaterThanOrEqual(44);
			} finally {
				await page.close();
			}
		}
	});

	it('opens a section with the nine options, takes a new choice and comes back with Done', async () => {
		const page = await openFixture('MultiChoiceFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-choice').first().waitFor();
			expect(await page.raw.locator('.t-sheet label.t-choice').count()).toBe(9);
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(2);
			await page.raw.locator('.t-sheet label.t-choice').nth(6).tap();
			expect(await page.raw.locator('#value').textContent()).toBe('v2,v5,v7');
			await page.raw.getByRole('button', { name: 'Done' }).tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.raw.locator('.t-dl-row b').textContent()).toBe('Dos, Cinco, Siete');
			expect(await page.raw.locator('.t-dl-row small').textContent()).toBe('3 of 9');
		} finally {
			await page.close();
		}
	});

	it('shows plain choice rows with six options', async () => {
		const page = await openFixture('MultiChoiceFixture', { props: { count: '6' } });
		try {
			expect(await page.raw.locator('label.t-choice').count()).toBe(6);
			expect(await page.raw.locator('.t-dl-row').count()).toBe(0);
			const row = await page.rect('label.t-choice');
			expect(row.height).toBeGreaterThanOrEqual(52);
		} finally {
			await page.close();
		}
	});
});
