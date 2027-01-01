import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

// Safari on iPhone itself cannot be driven from here; these checks hold the rules that make its fields be drawn like any
// other input, and that a field measures the same as a text input (48) in the engine the tests do have.
for (const theme of behaviorThemes) {
	describe(`date and time fields (${theme})`, () => {
		it('measures the same as a text input and draws its value at the left of the line', async () => {
			const page = await openFixture('DateFixture', { theme, width: 360, height: 760 });
			try {
				const text = await page.rect('#text');
				for (const selector of ['#date', '#from', '#to']) {
					const box = await page.rect(selector);
					expect(Math.round(box.height), selector).toBe(Math.round(text.height));
					const style = await page.style(selector, ['display', 'alignItems', 'textAlign', 'maxWidth']);
					expect(style, selector).toMatchObject({ display: 'flex', alignItems: 'center', textAlign: 'left' });
				}
				expect(Math.round(text.height)).toBe(48);
				expect((await page.style('#from', ['maxWidth'])).maxWidth).toBe('100%');
			} finally {
				await page.close();
			}
		});
	});
}

// Chrome draws its own picker icon at the right of a date or time field; a field that draws its own icon shows only that one,
// and a touch on its icon still lands on the field, which opens the picker of the system.
describe('a date or time field with its own icon', () => {
	it('shows no picker icon of the browser, and a field without its own icon keeps it', async () => {
		const page = await openFixture('DateFixture', { engine: 'chromium', width: 360, height: 760 });
		try {
			const shot = async (selector: string) => PNG.sync.read(await page.raw.locator(selector).screenshot());
			// The field as drawn, and the same field once the picker icon of the browser is taken away: equal when it was not drawn,
			// but for the corners, where the browser may draw a pixel one level of color apart from one time to the next.
			const drawsPicker = async (selector: string) => {
				const drawn = await shot(selector);
				await page.raw.addStyleTag({ content: `${selector}::-webkit-calendar-picker-indicator{display:none}` });
				return pixelmatch(drawn.data, (await shot(selector)).data, undefined, drawn.width, drawn.height) > 0;
			};
			for (const selector of ['#idate', '#ifrom', '#ito']) {
				expect(await drawsPicker(selector), selector).toBe(false);
				const icon = await page.raw.locator(selector).evaluate((el) => {
					const box = el.parentElement!.querySelector('.t-ico')!.getBoundingClientRect();
					return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
				});
				expect(await page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, icon), selector).toBe(selector.slice(1));
			}
			for (const selector of ['#date', '#from', '#to']) expect(await drawsPicker(selector), selector).toBe(true);
		} finally {
			await page.close();
		}
	});
});
