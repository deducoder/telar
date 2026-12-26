import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the content of a card (${theme})`, () => {
		it('is set in sans 400, at 16/24, in the color of the text, loose or in paragraphs', async () => {
			const page = await openFixture('CardBodyFixture', { theme, width: 390 });
			try {
				const names = ['fontFamily', 'fontSize', 'lineHeight', 'fontWeight', 'color'];
				const { fontFamily } = await page.style('#card h4', ['fontFamily']);
				const { color } = await page.style('.telar', ['color']);
				for (const id of ['#body', '#first', '#second']) expect(await page.style(id, names), id).toEqual({ fontFamily, fontSize: '16px', lineHeight: '24px', fontWeight: '400', color });
				// What has a class of its own keeps its color
				expect((await page.style('#help', ['color'])).color).toBe((await page.style('#detail', ['color'])).color);
			} finally {
				await page.close();
			}
		});

		it('leaves 16 under the head and between its blocks', async () => {
			const page = await openFixture('CardBodyFixture', { theme, width: 390 });
			try {
				const [head, body, first, second] = await Promise.all(['#card .t-card-head', '#body', '#first', '#second'].map((id) => page.rect(id)));
				expect([body.top - head.bottom, second.top - first.bottom]).toEqual([16, 16]);
			} finally {
				await page.close();
			}
		});
	});
}
