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

	it('keeps its bar in the accent when it is full: a limit, not a success', async () => {
		const page = await openFixture('MeterFixture');
		try {
			const colors = await page.raw.evaluate(() => {
				const token = (name: string) => {
					const probe = document.createElement('i');
					probe.style.color = `var(${name})`;
					document.querySelector('.telar')!.append(probe);
					const { color } = getComputedStyle(probe);
					probe.remove();
					return color;
				};
				return { full: getComputedStyle(document.querySelector('#piece .is-full .track > i')!).backgroundColor, accent: token('--accent'), success: token('--success') };
			});
			expect(colors.full).toBe(colors.accent);
			expect(colors.full).not.toBe(colors.success);
		} finally {
			await page.close();
		}
	});

	it('is heard once, as a meter', async () => {
		const page = await openFixture('MeterFixture');
		try {
			const heard = await page.raw.locator('#piece').ariaSnapshot();
			expect(heard.match(/- meter "/g)?.length).toBe(3);
			expect(heard).toContain('- meter "Elementos"');
			expect(heard).not.toMatch(/- text|progressbar/);
		} finally {
			await page.close();
		}
	});
});
