import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('box sizing inside the telar root', () => {
	for (const theme of behaviorThemes) {
		it(`a field counts its border and padding inside its width (${theme})`, async () => {
			const page = await openFixture('BoxesFixture', { width: 360, height: 760, theme });
			try {
				const column = await page.rect('#column');
				for (const id of ['#input', '#area']) {
					const box = await page.rect(id);
					expect(box.width).toBeCloseTo(column.width, 0);
				}
			} finally {
				await page.close();
			}
		});
	}

	it('leaves the boxes outside the root as the page sizes them', async () => {
		const page = await openFixture('BoxesFixture', { width: 360, height: 760 });
		try {
			expect((await page.rect('#outside')).width).toBe(244);
		} finally {
			await page.close();
		}
	});
});
