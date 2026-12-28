import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe.each(behaviorThemes)('the summary bar with a sheet open (%s)', (theme) => {
	it.each([
		['the bar', '.t-sumbar'],
		['what it carries above it', '#above']
	])('leaves %s under the sheet', async (_, piece) => {
		const page = await openFixture('SummaryBarSheetFixture', { theme, width: 360, height: 760, touch: true });
		try {
			await page.raw.waitForSelector('.t-sheet');
			const box = await page.rect(piece);
			expect(box.height).toBeGreaterThan(0);
			const reached = await page.raw.evaluate(([x, y, piece]) => document.elementFromPoint(x as number, y as number)?.closest(piece as string) != null, [box.left + box.width / 2, box.top + box.height / 2, piece]);
			expect(reached).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('the summary bar with a piece of the product above it, in its zone', () => {
	it('is 8 under it', async () => {
		const page = await openFixture('TabScreenFixture', { width: 390, height: 844, props: { summary: 'yes', over: 'yes' } });
		try {
			expect(Math.round((await page.rect('.t-sumbar')).top - (await page.rect('#above')).bottom)).toBe(8);
		} finally {
			await page.close();
		}
	});
});
