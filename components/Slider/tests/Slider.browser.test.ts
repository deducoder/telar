import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, heldAt, holdTransition, type FixturePage } from '../../../tests/browser/harness';
import { drag, open, places, said, spot } from '../../../tests/browser/slider';

afterAll(closeHarness);

const slider = (page: FixturePage) => page.raw.getByRole('slider');
const text = (page: FixturePage) => page.raw.locator('.t-slider-value').innerText();
const colorOf = (page: FixturePage, token: string) =>
	page.raw.evaluate((token) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = `var(${token})`;
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, token);

describe('Slider as it is seen', () => {
	it.each(['light', 'dark'] as const)('shows its name, its value and a circle of 24 filled with the accent, in %s', async (theme) => {
		const page = await open({ max: 50, value: 20 }, { theme, props: { unit: 'km' } });
		try {
			expect(await page.raw.locator('label', { hasText: 'Distancia' }).isVisible()).toBe(true);
			expect(await text(page)).toBe('20 km');
			const { backgroundColor, ...circle } = await page.style('.t-slider-thumb', ['width', 'height', 'backgroundColor', 'borderTopWidth', 'boxShadow']);
			expect(circle).toEqual({ width: '24px', height: '24px', borderTopWidth: '0px', boxShadow: 'none' });
			expect(backgroundColor).toBe(await colorOf(page, '--accent'));
			expect((await page.style('.t-slider-fill', ['backgroundColor'])).backgroundColor).toBe(backgroundColor);
			expect(await places(page)).toEqual([0.4]);
		} finally {
			await page.close();
		}
	});

	it.each([
		[{ value: 1250, max: 5000, type: 'money', decimals: 0 }, '$1,250'],
		[{ value: 15, type: 'percent' }, '15\u00a0%'],
		[{ value: 12500, max: 20000 }, '12,500'],
		[{ value: 2.24, max: 4, step: 'any', decimals: 1 }, '2.2'],
		[{ value: 2.24, max: 4, step: 'any', decimals: 1 }, '2.2 ×', '×']
	])('writes its value as Field does: %j', async (given, wanted, unit = '') => {
		const page = await open(given, { props: { unit } });
		try {
			expect(await text(page)).toBe(wanted);
			expect(await slider(page).getAttribute('aria-valuetext')).toBe(wanted);
		} finally {
			await page.close();
		}
	});

	it('says under it its help or, in its place, what is wrong', async () => {
		const page = await open({ value: 20, help: 'Desde tu casa.' });
		try {
			const heard = () => slider(page).evaluate((one) => document.getElementById(one.getAttribute('aria-describedby') ?? '')?.textContent);
			expect(await heard()).toBe('Desde tu casa.');
			await page.raw.evaluate(() => (window as any).change({ error: 'Ahí no llegamos.' }));
			expect(await heard()).toBe('Ahí no llegamos.');
			expect(await slider(page).getAttribute('aria-invalid')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('breaks a long name and a long value at 320 with nothing out of its place, also on a phone at 200 %', async () => {
		for (const width of [320, 195]) {
			const page = await open({ label: 'Distancia máxima a la que quieres que lleguen tus entregas', value: 20 }, { width, props: { unit: 'kilómetros desde la puerta de tu casa' } });
			try {
				const found = await page.raw.evaluate(() => {
					const [name, value, bar] = ['.t-label', '.t-slider-value', '.t-slider-track'].map((one) => document.querySelector(one)!.getBoundingClientRect());
					return { apart: value.left >= name.right, above: Math.max(name.bottom, value.bottom) <= bar.top, over: document.documentElement.scrollWidth - innerWidth };
				});
				expect(found).toEqual({ apart: true, above: true, over: 0 });
			} finally {
				await page.close();
			}
		}
	});
});

describe('Slider as it moves', () => {
	it('stops in each step, tells its value while it moves and the product once, when it is let go', async () => {
		const page = await open({ min: 15, max: 120, step: 15, value: 45 });
		try {
			const at = await spot(page, 2 / 7);
			const seen = new Set<string>();
			await page.raw.mouse.move(at.x, at.y);
			await page.raw.mouse.down();
			for (let part = 0.3; part < 0.81; part += 0.02) {
				await page.raw.mouse.move((await spot(page, part)).x, at.y);
				seen.add(await text(page));
			}
			expect([...seen]).toEqual(['45', '60', '75', '90', '105']);
			expect((await said(page)).heard).toEqual([]);
			await page.raw.mouse.up();
			await page.settled();
			expect(await said(page)).toEqual({ value: 105, heard: [105] });
			expect(await places(page)).toEqual([0.857]);
		} finally {
			await page.close();
		}
	});

	it('stays where it is let go with any step', async () => {
		const page = await open({ min: 1, max: 4, step: 'any', decimals: 1, value: 2 });
		try {
			await drag(page, 1 / 3, 0.617);
			const { value, heard } = await said(page);
			expect(value).toBeCloseTo(1 + 3 * 0.617, 1);
			expect(value * 10).not.toBe(Math.round(value * 10));
			expect(heard).toEqual([value]);
			expect((await places(page))[0]).toBeCloseTo((value - 1) / 3, 2);
		} finally {
			await page.close();
		}
	});

	it('keeps the decimals of its steps', async () => {
		const page = await open({ max: 1, step: 0.1, value: 0.2 });
		try {
			await slider(page).press('ArrowRight');
			expect(await said(page)).toEqual({ value: 0.3, heard: [0.3] });
			expect(await text(page)).toBe('0.3');
		} finally {
			await page.close();
		}
	});

	it('goes to where the bar is touched', async () => {
		const page = await open({ value: 20 });
		try {
			await drag(page, 0.7);
			expect(await said(page)).toEqual({ value: 70, heard: [70] });
		} finally {
			await page.close();
		}
	});

	it('moves its circle, its color and its marks together, one step to the other', async () => {
		const page = await open({ max: 50, step: 10, value: 10, marks: true }, { prepare: (page) => holdTransition(page, '.t-slider', '--t-slider-0') });
		try {
			await page.raw.evaluate(() => {
				addEventListener('transitionrun', () => {
					const { slide } = (window as any).__held ?? {};
					if (!slide || (window as any).__both) return;
					const [thumb, fill, on, track] = ['thumb', 'fill', 'on', 'track'].map((one) => document.querySelector(`.t-slider-${one}`)!);
					(window as any).__both = [0, 0.2, 0.5, 0.8, 1].map((part) => {
						slide.currentTime = slide.effect.getComputedTiming().duration * part * 0.999;
						const circle = thumb.getBoundingClientRect();
						const { left, right } = track.getBoundingClientRect();
						const middle = circle.left + circle.width / 2;
						// The marks of the other color are seen up to where the color of the bar is
						return { from: middle - left, apart: Math.max(...[fill, on].map((one) => Math.abs(right - middle - parseFloat(getComputedStyle(one).clipPath.split(' ')[1])))) };
					});
				});
			});
			await slider(page).press('ArrowRight');
			await heldAt(page.raw, [0, 1]);
			const both: { from: number; apart: number }[] = await page.raw.evaluate(() => (window as any).__both);
			expect(both.every(({ apart }) => apart < 0.6)).toBe(true);
			const way = both.map(({ from }) => from);
			expect(way).toEqual([...way].sort((a, b) => a - b));
			expect(way[4] - way[0]).toBeGreaterThan(50);
			expect(way[2]).toBeGreaterThan(way[0] + 5);
		} finally {
			await page.close();
		}
	});

	it('moves at once with less motion, and with any step always', async () => {
		for (const [given, reducedMotion] of [[{ step: 10 }, true], [{ step: 'any' }, false]] as const) {
			const page = await open({ value: 20, ...given }, { reducedMotion });
			try {
				const { transitionProperty, transitionDuration } = await page.style('.t-slider', ['transitionProperty', 'transitionDuration']);
				expect(transitionProperty === 'none' || transitionDuration === '0s').toBe(true);
			} finally {
				await page.close();
			}
		}
	});

	it('grows its circle while it is pressed', async () => {
		const page = await open({ value: 50 });
		try {
			const { x, y } = await spot(page, 0.5);
			await page.raw.mouse.move(x, y);
			await page.raw.mouse.down();
			await page.settled();
			expect((await page.rect('.t-slider-thumb')).width).toBeCloseTo(28, 0);
			await page.raw.mouse.up();
			await page.settled();
			expect((await page.rect('.t-slider-thumb')).width).toBe(24);
		} finally {
			await page.close();
		}
	});

	it('follows the product, and draws at its limit a value outside of it', async () => {
		const page = await open({ value: 20, max: 50, step: 10 });
		try {
			const change = (next: object) => page.raw.evaluate((next) => (window as any).change(next), next);
			await change({ value: 40 });
			await page.settled();
			expect([await places(page), await text(page), await slider(page).inputValue()]).toEqual([[0.8], '40', '40']);
			await change({ value: 900 });
			await page.settled();
			expect([await places(page), await text(page), await slider(page).inputValue()]).toEqual([[1], '50', '50']);
			await change({ max: 100, value: 50 });
			await page.settled();
			expect([await places(page), await text(page), await slider(page).inputValue()]).toEqual([[0.5], '50', '50']);
			expect((await said(page)).heard).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('stays at its start when its limits are the same', async () => {
		const page = await open({ min: 5, max: 5, value: 5 });
		try {
			expect([await places(page), await text(page)]).toEqual([[0], '5']);
			await drag(page, 0, 0.8);
			expect(await said(page)).toEqual({ value: 5, heard: [] });
			expect(await places(page)).toEqual([0]);
		} finally {
			await page.close();
		}
	});

	it('does not move while it is disabled, and is seen at half', async () => {
		const page = await open({ value: 20, disabled: true });
		try {
			await drag(page, 0.2, 0.8);
			expect(await said(page)).toEqual({ value: 20, heard: [] });
			expect((await page.style('.t-slider-row', ['opacity'])).opacity).toBe('0.5');
			expect(await slider(page).isDisabled()).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('Slider with the keyboard and a screen reader', () => {
	it('moves one step with the arrows, says its name and its value as it is read, and draws its ring outside', async () => {
		const page = await open({ max: 60, step: 5, value: 20 }, { props: { unit: 'minutos' } });
		try {
			await page.raw.locator('#before').focus();
			await page.raw.keyboard.press('Tab');
			await page.settled();
			expect(await page.raw.getByRole('slider', { name: 'Distancia', exact: true }).evaluate((one) => one === document.activeElement)).toBe(true);
			expect(await slider(page).getAttribute('aria-valuetext')).toBe('20 minutos');
			const ring = await page.style('.t-slider-thumb', ['outlineStyle', 'outlineOffset', 'outlineColor']);
			expect(ring).toEqual({ outlineStyle: 'solid', outlineOffset: '2px', outlineColor: await colorOf(page, '--accent') });
			await page.raw.keyboard.press('ArrowRight');
			await page.raw.keyboard.press('ArrowUp');
			await page.raw.keyboard.press('ArrowLeft');
			expect(await said(page)).toEqual({ value: 25, heard: [25, 30, 25] });
			expect(await slider(page).getAttribute('aria-valuetext')).toBe('25 minutos');
			await page.raw.keyboard.press('End');
			expect((await said(page)).value).toBe(60);
			// What is seen is not said again: the control says it
			expect(await page.attribute('.t-slider-value', 'aria-live')).toBe('off');
		} finally {
			await page.close();
		}
	});
});

describe('Slider in Safari of an iPhone', () => {
	it('draws neither the shadow of the browser on its circle nor a box when it is touched', async () => {
		const page = await open({ value: 20 }, { touch: true, width: 390 });
		try {
			const found = await slider(page).evaluate((one) => {
				const { webkitTapHighlightColor, outlineStyle, backgroundColor } = getComputedStyle(one) as CSSStyleDeclaration & { webkitTapHighlightColor: string };
				// The circle of the browser has no computed style that every engine gives: it is read in the rule that the page loaded
				const rule = [...document.querySelectorAll('style')].map((style) => /\.t-slider input::-webkit-slider-thumb\{([^}]*)\}/.exec(style.textContent ?? '')?.[1]).find(Boolean) ?? '';
				return { webkitTapHighlightColor, outlineStyle, backgroundColor, circle: ['-webkit-appearance:none', 'box-shadow:none', 'background:none'].map((one) => rule.split(';').includes(one)) };
			});
			expect(found).toEqual({ webkitTapHighlightColor: 'rgba(0, 0, 0, 0)', outlineStyle: 'none', backgroundColor: 'rgba(0, 0, 0, 0)', circle: [true, true, true] });
		} finally {
			await page.close();
		}
	});
});
