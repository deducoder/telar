// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { drag, open, places, said } from '../../../tests/browser/slider';
import SliderFixture from '../../../tests/browser/fixtures/SliderFixture.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

const draw = (given: object) => render(SliderFixture, { props: { given: JSON.stringify(given) } }).body;
const ends = { range: true, startLabel: 'Desde', endLabel: 'Hasta', startName: 'from', endName: 'to' };

describe('Slider in a form without JavaScript', () => {
	it('is the control of the browser, which moves and sends its value once', async () => {
		const sent = await sentWithoutScript(draw({ name: 'distance', max: 50, step: 5, value: 20, buttons: true, marks: true }), async (page) => {
			const control = page.getByRole('slider', { name: 'Distancia' });
			expect(await control.evaluate((one) => getComputedStyle(one).appearance)).toBe('auto');
			// Nothing that would stay behind while it moves
			for (const one of ['.t-slider-draw', '.t-slider-thumb', '.t-slider-value', '.t-slider-go']) expect(await page.locator(one).first().isVisible(), one).toBe(false);
			await control.press('ArrowRight');
		});
		expect(sent).toEqual([['distance', '25']]);
	});

	it('sends the start and the end of a range, each one in its control, apart', async () => {
		const sent = await sentWithoutScript(draw({ ...ends, start: 20, end: 60 }), async (page) => {
			const [start, end] = await Promise.all(['Desde', 'Hasta'].map((name) => page.getByRole('slider', { name }).boundingBox()));
			expect(end!.y).toBeGreaterThanOrEqual(start!.y + start!.height);
			await page.mouse.click(start!.x + start!.width / 2, start!.y + start!.height / 2);
		});
		expect(sent).toEqual([['from', '50'], ['to', '60']]);
	});

	it('is a select with a list, so its value goes and not its place', async () => {
		const values = [{ value: 's', label: 'Chico' }, { value: 'm', label: 'Normal' }, 'l'];
		expect(await sentWithoutScript(draw({ name: 'size', values, value: 'm' }), async () => {})).toEqual([['size', 'm']]);
		const sent = await sentWithoutScript(draw({ name: 'size', values, value: 'm' }), async (page) => {
			expect(await page.getByRole('slider').count()).toBe(0);
			const pick = page.getByRole('combobox', { name: 'Distancia' });
			expect(await pick.locator('option').allInnerTexts()).toEqual(['Chico', 'Normal', 'l']);
			await pick.selectOption({ label: 'Chico' });
		});
		expect(sent).toEqual([['size', 's']]);
		expect(await sentWithoutScript(draw({ ...ends, values: [1, 5, 10], start: 1, end: 5 }), async (page) => void (await page.getByRole('combobox', { name: 'Hasta' }).selectOption('10')))).toEqual([['from', '1'], ['to', '10']]);
	});

	it('sends nothing while it is disabled', async () => {
		for (const given of [{ name: 'distance', value: 20 }, { name: 'size', values: [1, 2], value: 2 }, { ...ends, start: 1, end: 2 }]) expect(await sentWithoutScript(draw({ ...given, disabled: true }), async () => {})).toEqual([]);
	});
});

describe('Slider in a form with JavaScript', () => {
	it.each([
		['its value', { name: 'distance', value: 20, max: 50 }, 0.4, 0.8, [['distance', '40']]],
		['the value of a list and not its place', { name: 'every', values: [5, 15, 30], value: 5 }, 0, 0.5, [['every', '15']]],
		['its start and its end', { ...ends, start: 20, end: 60 }, 0.2, 0.3, [['from', '30'], ['to', '60']]],
		['the ones of a list', { ...ends, values: [1, 5, 10], start: 1, end: 10 }, 0, 0.5, [['from', '5'], ['to', '10']]],
		['nothing while it is disabled', { name: 'distance', value: 20, disabled: true }, 0.2, 0.8, []],
		['nothing of a list while it is disabled', { name: 'every', values: [5, 15], value: 5, disabled: true }, 0, 1, []]
	])('sends %s, once', async (_, given, from, to, wanted) => {
		const page = await open(given);
		try {
			await drag(page, from, to);
			await page.raw.locator('#send').click();
			expect(JSON.parse((await page.raw.locator('#sent').textContent())!)).toEqual(wanted);
		} finally {
			await page.close();
		}
	});

	it.each([
		['one value', { name: 'distance', value: 20 }, 0.2, 0.8, 20, [0.2]],
		['a range', { ...ends, start: 20, end: 60 }, 0.6, 0.9, [20, 60], [0.2, 0.6]]
	])('goes back to where it started when its form is reset: %s', async (_, given, from, to, wanted, at) => {
		const page = await open(given);
		try {
			await drag(page, from, to);
			expect((await said(page)).value).not.toEqual(wanted);
			await page.raw.locator('#reset').click();
			await expect.poll(async () => (await said(page)).value).toEqual(wanted);
			await page.settled();
			expect(await places(page)).toEqual(at);
			expect(await page.raw.evaluate(() => [...document.querySelectorAll<HTMLInputElement>('input[type=range]')].map((one) => one.value))).toEqual([wanted].flat().map(String));
		} finally {
			await page.close();
		}
	});
});

describe('Slider that the server drew', () => {
	it.each([
		['where it was left before the page ran', { name: 'distance', value: 20 }, ['35'], { shown: '35', value: 35, heard: [35], sent: [['distance', '35']] }],
		['where it came', { name: 'distance', value: 20 }, [], { shown: '20', value: 20, heard: [], sent: [['distance', '20']] }],
		['the value of a list', { name: 'every', values: [5, 15, 30], value: 5 }, ['2'], { shown: '30', value: 30, heard: [30], sent: [['every', '30']] }],
		['the two of a range', { ...ends, start: 20, end: 60 }, ['30', '70'], { shown: '30 a 70', value: [30, 70], heard: [[30, 70]], sent: [['from', '30'], ['to', '70']] }],
		['a range whose circles were crossed, in order', { ...ends, start: 20, end: 60 }, ['80'], { shown: '60 a 60', value: [60, 60], heard: [[60, 60]], sent: [['from', '60'], ['to', '60']] }]
	])('keeps %s', async (_, given, moved, wanted) => {
		const page = await openFixture('SliderHydrateFixture');
		try {
			const problems: string[] = [];
			page.raw.on('console', (message) => message.type() !== 'debug' && problems.push(message.text()));
			const found = await page.raw.evaluate(([body, props, moved]) => (window as any).hydrated(body, props, moved), [draw(given), { given: JSON.stringify(given) }, moved] as const);
			expect(found).toEqual({ same: true, ...wanted });
			expect(problems).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it.each([
		['the value of a list', { name: 'every', values: [5, 15, 30], value: 30 }, [['every', '30']]],
		['the two of a list', { ...ends, values: [1, 5, 10], start: 1, end: 10 }, [['from', '1'], ['to', '10']]],
		['nothing while it is disabled', { name: 'every', values: [5, 15], value: 5, disabled: true }, []]
	])('sends %s before the page ran, with no select in sight', async (_, given, wanted) => {
		const page = await openFixture('SliderFixture');
		try {
			const found = await page.raw.evaluate((body) => {
				document.body.innerHTML = body;
				return { sent: [...new FormData(document.querySelector('form')!)], seen: [...document.querySelectorAll('select')].filter((one) => one.checkVisibility()).length };
			}, draw(given));
			expect(found).toEqual({ sent: wanted, seen: 0 });
		} finally {
			await page.close();
		}
	});

	it('is already in its place, with the value over its circle inside the bar', async () => {
		const given = { value: 100, valuePlace: 'thumb' };
		const page = await openFixture('SliderFixture');
		try {
			const found = await page.raw.evaluate((body) => {
				document.body.innerHTML = body;
				const [value, circle, bar] = ['value', 'thumb', 'track'].map((one) => document.querySelector(`.t-slider-${one}`)!.getBoundingClientRect());
				return [bar.right - circle.right, value.right - bar.right < 0.5];
			}, draw(given));
			expect(found).toEqual([0, true]);
		} finally {
			await page.close();
		}
	});
});
