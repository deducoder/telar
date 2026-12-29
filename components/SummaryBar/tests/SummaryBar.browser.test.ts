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

describe.each(behaviorThemes)('the summary bar with a long title (%s)', (theme) => {
	it('is 64 with a title of one line and grows with one of two, upwards and with 8 of room around the text', async () => {
		const page = await openFixture('SummaryBarSheetFixture', { theme, width: 360, height: 760, touch: true });
		try {
			const one = await page.rect('.t-sumbar');
			expect(one.height).toBe(64);
			await page.raw.locator('.t-sumbar b').evaluate((title) => {
				title.textContent = '12 productos seleccionados';
				title.insertAdjacentHTML('afterend', '<small>Total $180</small>');
			});
			const [bar, title, detail] = [await page.rect('.t-sumbar'), await page.rect('.t-sumbar b'), await page.rect('.t-sumbar small')];
			expect([title.height, detail.height]).toEqual([44, 18]);
			expect(title.top - bar.top).toBeGreaterThanOrEqual(8);
			expect(bar.bottom - detail.bottom).toBeGreaterThanOrEqual(8);
			expect(bar.bottom).toBe(one.bottom);
		} finally {
			await page.close();
		}
	});
});
