import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const pad = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) => page.style(selector, ['paddingLeft', 'paddingRight']);

describe('range field of times on a 320 px phone', () => {
	it('gives the time of a field without icon the same space on both sides, so the whole time shows', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 600 });
		try {
			for (const label of ['From', 'To']) {
				const { paddingLeft, paddingRight } = await pad(page, `#plain input[aria-label="${label}"]`);
				expect(paddingLeft).toBe('16px');
				expect(paddingRight).toBe('16px');
			}
			if (page.engine === 'chromium') {
				// WebKit keeps slack inside its time value, so scrollWidth says nothing there; the padding above is what it needs
				const cut = await page.raw.locator('#plain input').evaluateAll((all) => all.map((i) => (i as HTMLInputElement).scrollWidth - (i as HTMLInputElement).clientWidth));
				expect(cut).toEqual([0, 0]);
			}
		} finally {
			await page.close();
		}
	});

	it('keeps the space of the icon on a field that has one', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 600 });
		try {
			for (const label of ['From with icon', 'To with icon']) {
				expect((await pad(page, `#icon input[aria-label="${label}"]`)).paddingLeft).toBe('44px');
			}
		} finally {
			await page.close();
		}
	});
});

describe('range field of dates', () => {
	const look = ['height', 'paddingLeft', 'paddingRight', 'textAlign', 'display', 'alignItems', 'maxWidth'];

	it('draws a date with its icon like a time with its icon, and a date alone with its icon like one end of the range', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 390, height: 900 });
		try {
			const time = await page.style('#icon input[aria-label="From with icon"]', look);
			expect(time).toMatchObject({ height: '52px', paddingLeft: '44px', textAlign: 'left', maxWidth: '100%' });
			for (const label of ['From date', 'To date']) expect(await page.style(`#dates input[aria-label="${label}"]`, look), label).toEqual(time);
			const single = await page.style('#single input', look);
			expect({ ...single, maxWidth: time.maxWidth }).toEqual(time);
		} finally {
			await page.close();
		}
	});

	it('fits the whole date on a 320 px phone without the icon, with the same space on both sides', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 900 });
		try {
			const range = await page.rect('#dates-plain .t-range');
			for (const label of ['From plain date', 'To plain date']) {
				const selector = `#dates-plain input[aria-label="${label}"]`;
				expect(await pad(page, selector), label).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
				expect((await page.rect(selector)).right, label).toBeLessThanOrEqual(range.right + 0.5);
			}
			// The date as the system writes it fits inside the padding. Chromium also draws its own picker icon after the date, which is left out at this width: a phone has none
			const room = await page.raw.locator('#dates-plain input').evaluateAll((all) => {
				const format = new Intl.DateTimeFormat(navigator.language, { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' });
				const context = document.createElement('canvas').getContext('2d')!;
				return all.map((one) => {
					const input = one as HTMLInputElement;
					const style = getComputedStyle(input);
					const text = format.format(input.valueAsDate!);
					context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
					return input.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - context.measureText(text).width;
				});
			});
			for (const free of room) expect(free).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});
