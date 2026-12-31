import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('Meter', () => {
	it('draws the same as the t-meter written by hand, alone and in t-meters, half and full', async () => {
		const page = await openFixture('MeterFixture');
		try {
			/** Every box of a drawing, from its own corner, with all its computed style. */
			const drawn = (id: string) =>
				page.raw.evaluate((id) => {
					const root = document.getElementById(id)!;
					const from = root.getBoundingClientRect();
					return [...root.querySelectorAll('*')].map((one) => {
						const { left, top, width, height } = one.getBoundingClientRect();
						const style = getComputedStyle(one);
						return [one.tagName, one.className, left - from.left, top - from.top, width, height, one.children.length ? '' : one.textContent, ...[...style].map((name) => `${name}:${style.getPropertyValue(name)}`)];
					});
				}, id);
			const hand = await drawn('hand');
			expect(hand.length).toBe(19);
			expect(await drawn('piece')).toEqual(hand);
		} finally {
			await page.close();
		}
	});
});
