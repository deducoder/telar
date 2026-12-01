import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openPiece } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('a compact card', () => {
	// A set of fields that repeats goes in its own compact card, with its title inside (manual, Lists › Group or loose)
	it('is a card with less padding that holds its title, in the voice of the text, and its fields inside, loose', async () => {
		const page = await openPiece('Card');
		try {
			const card = await page.raw.locator('.t-card.t-card--compact').first().evaluate((node) => {
				const style = getComputedStyle(node);
				const box = node.getBoundingClientRect();
				const heading = node.querySelector('.t-card-head h4')!;
				const title = heading.getBoundingClientRect();
				const voice = getComputedStyle(heading);
				const fields = [...node.querySelectorAll('.t-field')].map((field) => field.getBoundingClientRect());
				return {
					padding: style.paddingTop,
					titleInside: title.top >= box.top && title.bottom <= box.bottom,
					titleVoice: `${voice.fontFamily.split(',')[0].replace(/"/g, '')} ${voice.fontWeight} ${voice.fontSize}/${voice.lineHeight}`,
					fields: fields.length,
					fieldsInside: fields.every((field) => field.left >= box.left && field.right <= box.right && field.bottom <= box.bottom),
					grouped: node.querySelector('.t-group .t-field') !== null
				};
			});
			expect(card).toEqual({ padding: '20px', titleInside: true, titleVoice: 'IBM Plex Sans 500 16px/22px', fields: 2, fieldsInside: true, grouped: false });
		} finally {
			await page.close();
		}
	});
});
