import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const pad = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) => page.style(selector, ['paddingLeft', 'paddingRight']);

describe('range field of times on a 320 px phone', () => {
	it('shows the whole time next to its icon, which each box brings', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 600, touch: true });
		try {
			for (const at of [1, 2]) expect(await pad(page, `#plain .t-range > div:nth-of-type(${at}) input`)).toEqual({ paddingLeft: '44px', paddingRight: '16px' });
			if (page.engine === 'chromium') {
				// WebKit keeps slack inside its time value, so scrollWidth says nothing there; the padding above is what it needs
				const cut = await page.raw.locator('#plain input').evaluateAll((all) => all.map((i) => (i as HTMLInputElement).scrollWidth - (i as HTMLInputElement).clientWidth));
				expect(cut).toEqual([0, 0]);
			}
		} finally {
			await page.close();
		}
	});
});

describe('range field of dates', () => {
	const look = ['height', 'paddingLeft', 'paddingRight', 'textAlign', 'display', 'alignItems', 'maxWidth'];
	/** The field of the device in a box, from 1. */
	const box = (id: string, at: number) => `#${id} .t-range > div:nth-of-type(${at}) input`;

	it('draws a date with its icon like a time with its icon, and a date alone with its icon like one end of the range', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 390, height: 900, touch: true });
		try {
			const time = await page.style(box('icon', 1), look);
			expect(time).toMatchObject({ height: '52px', paddingLeft: '44px', textAlign: 'left', maxWidth: '100%' });
			for (const id of ['dates', 'dates-plain']) for (const at of [1, 2]) expect(await page.style(box(id, at), look), `${id} ${at}`).toEqual(time);
			const single = await page.style('#single input', look);
			expect({ ...single, maxWidth: time.maxWidth }).toEqual(time);
		} finally {
			await page.close();
		}
	});

	it('fits the whole date on a 320 px phone without the icon, with the same space on both sides', async () => {
		const page = await openFixture('RangeFieldFixture', { width: 320, height: 900, touch: true });
		try {
			const range = await page.rect('#dates-plain .t-range');
			for (const at of [1, 2]) {
				const selector = box('dates-plain', at);
				expect(await pad(page, selector), selector).toEqual({ paddingLeft: '16px', paddingRight: '16px' });
				expect((await page.rect(selector)).right, selector).toBeLessThanOrEqual(range.right + 0.5);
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

describe('range field of numbers', () => {
	it.each([
		['money', 'number:150', 'number:12500', ['150.00', '12,500.00']],
		['percent', 'number:10', 'number:25', ['10', '25']],
		['number', 'number:1000', 'number:12500', ['1,000', '12,500']]
	])('fits the whole %s with its sign on a 320 px phone, in two boxes of 52 with the same width', async (type, start, end, seen) => {
		const page = await openFixture('RangeTypesFixture', { width: 320, height: 600, touch: true, props: { type, start, end } });
		try {
			const boxes = await page.raw.locator('.t-range .t-input').evaluateAll((all) =>
				all.map((one) => {
					const input = one as HTMLInputElement;
					const { width, height } = input.getBoundingClientRect();
					return { value: input.value, width, height, cut: input.scrollWidth - input.clientWidth };
				})
			);
			expect(boxes.map((one) => [one.value, one.height, one.cut])).toEqual(seen.map((value) => [value, 52, 0]));
			expect(boxes[0].width).toBeCloseTo(boxes[1].width, 1);
			const said = page.raw.locator('.t-help');
			expect(await said.count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('lets the click that leaves a box reach its button before its error moves it', async () => {
		const page = await openFixture('RangeTypesFixture', { width: 390, height: 700, props: { type: 'number', start: 'number:9', end: 'number:12', help: '' } });
		try {
			await page.raw.evaluate(() => document.querySelector('#next')!.addEventListener('click', () => (document.querySelector('#after')!.textContent = 'Clic')));
			await page.raw.getByLabel('Hasta').fill('4');
			await page.raw.click('#next');
			await page.raw.getByText('El final no puede ser menor que el inicio.').waitFor();
			expect(await page.raw.textContent('#after')).toBe('Clic');
			expect(await page.raw.locator('.t-range [aria-invalid="true"]').count()).toBe(2);
		} finally {
			await page.close();
		}
	});
});

describe('range field of quantities', () => {
	it.each([390, 320])('draws each box as a field of 52 with less and more inside, at %i', async (width) => {
		const page = await openFixture('RangeTypesFixture', { width, height: 600, touch: true, props: { type: 'quantity', start: 'number:2', end: 'number:8', min: 'number:1', max: 'number:200' } });
		try {
			const boxes = await page.raw.locator('.t-stepper--field').evaluateAll((all) =>
				all.map((one) => {
					const box = one.getBoundingClientRect();
					const inside = [...one.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
					const input = one.querySelector('input')!;
					input.value = '200';
					return {
						height: box.height,
						radius: getComputedStyle(one).borderRadius,
						weight: getComputedStyle(input).fontWeight,
						buttons: inside.map(({ width, height }) => [width, height]),
						within: inside[0].left >= box.left && inside[1].right <= box.right,
						cut: input.scrollWidth - input.clientWidth
					};
				})
			);
			const box = { height: 52, radius: '16px', weight: '400', buttons: [[44, 44], [44, 44]], within: true, cut: 0 };
			expect(boxes).toEqual([box, box]);
		} finally {
			await page.close();
		}
	});
});
