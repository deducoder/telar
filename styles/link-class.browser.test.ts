import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

/** What a product that writes the classes sees: its measure, its letter, its color and its line, with the tokens of the page. */
const seen = (page: FixturePage, selector: string) =>
	page.raw.locator(selector).evaluate((one) => {
		const { height } = one.getBoundingClientRect();
		const { color, fontSize, lineHeight, fontWeight, display, textDecorationLine, textDecorationColor, textDecorationThickness, textUnderlineOffset } = getComputedStyle(one);
		const paint = (value: string) => {
			const probe = one.closest('.telar')!.appendChild(document.createElement('i'));
			probe.style.color = value;
			const now = getComputedStyle(probe).color;
			probe.remove();
			return now;
		};
		const names = { [paint('var(--accent)')]: 'accent', [paint('var(--text)')]: 'text', [paint('transparent')]: 'none', [paint('color-mix(in srgb,var(--text) 40%,transparent)')]: 'text at 40 %' };
		return { height, letter: `${fontWeight} ${fontSize}/${lineHeight}`, display, color: names[color] ?? color, line: `${textDecorationLine} ${textDecorationThickness} ${textUnderlineOffset}`, lineColor: names[textDecorationColor] ?? textDecorationColor };
	});

describe.each(['light', 'dark'] as const)('the classes of a link in %s', (theme) => {
	it('keep the measure and the look they had: alone with no line until it is pointed at, and in a paragraph with it', async () => {
		const page = await openFixture('LinkFixture', { theme });
		try {
			const alone = { height: 44, letter: '400 16px/24px', color: 'accent', line: 'underline 1px 4px', lineColor: 'none' };
			for (const one of ['#class', '#button']) {
				expect(await seen(page, one), one).toMatchObject(alone);
				await page.raw.hover(one);
				await page.settled();
				expect(await seen(page, one), one).toMatchObject({ ...alone, lineColor: 'accent' });
			}
			const inside = { letter: '400 16px/24px', display: 'inline', color: 'text', line: 'underline 1px 4px', lineColor: 'text at 40 %' };
			expect(await seen(page, '#class-inline')).toMatchObject(inside);
			await page.raw.hover('#class-inline');
			await page.settled();
			expect(await seen(page, '#class-inline')).toMatchObject({ ...inside, color: 'accent', lineColor: 'accent' });
		} finally {
			await page.close();
		}
	});
});
