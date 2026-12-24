import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { chosen, hour, minute, rows } from '../../../tests/browser/columns';

afterAll(closeHarness);

describe('the two columns of a time', () => {
	it.each([
		['24', ['08', '09', '10', '11', '12']],
		['12', ['8 am', '9 am', '10 am', '11 am', '12 pm']]
	])('have five rows of 44 each, with the chosen ones in the band, in %s hours', async (cycle, hours) => {
		const page = await openFixture('TimeColumnsFixture', { width: 390, height: 844, props: { cycle } });
		try {
			expect(await rows(page, hour)).toEqual(hours);
			expect(await rows(page, minute)).toEqual(['28', '29', '30', '31', '32']);
			const [panel, column] = [await page.rect('#panel'), await page.rect(hour)];
			expect([panel.width, panel.height, column.height]).toEqual([176, 270, 220]);
			// Its band is the third row, whole
			expect(column.top + 88 - panel.top).toBe(129);
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('#panel')!, '::before').top)).toBe('128px');
		} finally {
			await page.close();
		}
	});
});

describe('a column that slides', () => {
	it('is at its time when it is drawn after its time was put, as with styles that come later', async () => {
		const page = await openFixture('TimeColumnsFixture', { width: 1280, height: 800 });
		try {
			await page.raw.evaluate(async () => {
				const panel = document.querySelector<HTMLElement>('#panel')!;
				panel.style.display = 'none';
				(window as unknown as { set: (next: string) => void }).set('15:07');
				// Not drawn in a whole frame
				for (let frame = 0; frame < 2; frame++) await new Promise(requestAnimationFrame);
				panel.style.display = '';
			});
			expect(await chosen(page)).toBe('15:07');
			expect(await page.raw.textContent('#given')).toBe('');
		} finally {
			await page.close();
		}
	});
});
