import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const colorOf = (variable: string) => `(() => { const p = document.createElement('i'); p.style.color = 'var(${variable})'; p.style.backgroundColor = 'var(${variable})'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`;

describe('state head', () => {
	for (const theme of behaviorThemes) {
		it(`draws a 24 icon in a 48 circle in the accent tint, the title 28/36 in serif and the text 16/24 muted, left aligned (${theme})`, async () => {
			const page = await openFixture('StateHeadFixture', { theme });
			try {
				const circle = await page.rect('#head > .ico');
				expect([circle.width, circle.height]).toEqual([48, 48]);
				expect((await page.style('#head > .ico', ['borderRadius'])).borderRadius).toBe('999px');
				const icon = await page.rect('#head > .ico > .t-ico');
				expect([icon.width, icon.height]).toEqual([24, 24]);
				const tint = await page.evaluate<string>(`(() => { const p = document.createElement('i'); p.style.backgroundColor = 'var(--accent-tint)'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; })()`);
				const ico = await page.style('#head > .ico', ['backgroundColor', 'color']);
				expect(ico.backgroundColor).toBe(tint);
				expect(ico.color).toBe(await page.evaluate<string>(colorOf('--accent')));
				const title = await page.style('#head h1', ['fontSize', 'lineHeight', 'fontFamily']);
				expect([title.fontSize, title.lineHeight]).toEqual(['28px', '36px']);
				expect(title.fontFamily).toContain('Serif');
				const text = await page.style('#head p', ['fontSize', 'lineHeight', 'color']);
				expect([text.fontSize, text.lineHeight]).toEqual(['16px', '24px']);
				expect(text.color).toBe(await page.evaluate<string>(colorOf('--text-muted')));
				const head = await page.rect('#head');
				const h1 = await page.rect('#head h1');
				expect(Math.round(h1.left - head.left)).toBe(0);
				expect(Math.round(circle.left - head.left)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`puts Steps 24 under the head (${theme})`, async () => {
			const page = await openFixture('StateHeadFixture', { theme });
			try {
				const head = await page.rect('#head');
				const steps = await page.rect('#steps');
				expect(Math.round(steps.top - head.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});
	}

	/** The color of a symbol over its circle composited on the surface, and its contrast, in the WCAG formula. */
	const read = (status: string) => {
		const head = document.getElementById(`tone-${status}`)!;
		const ico = head.querySelector('.ico')!;
		const tone = [...head.classList].find((one) => one.startsWith('t-statehead--'))!.slice('t-statehead--'.length);
		const resolve = (css: string, property: 'color' | 'backgroundColor') => {
			const probe = document.createElement('i');
			probe.style[property] = css;
			head.append(probe);
			const value = getComputedStyle(probe)[property];
			probe.remove();
			return value;
		};
		const channels = (color: string) => color.match(/[\d.]+/g)!.map(Number);
		// A color in the srgb() form of color-mix carries its channels from 0 to 1
		const rgba = (color: string) => {
			const [r, g, b, a = 1] = channels(color);
			return color.startsWith('color(') ? [r * 255, g * 255, b * 255, a] : [r, g, b, a];
		};
		const over = (top: number[], bottom: number[]) => top.slice(0, 3).map((value, at) => value * top[3] + bottom[at] * (1 - top[3]));
		const lum = (rgb: number[]) => {
			const [r, g, b] = rgb.map((v) => {
				const c = v / 255;
				return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
			});
			return 0.2126 * r + 0.7152 * g + 0.0722 * b;
		};
		const surface = rgba(getComputedStyle(document.querySelector('.telar')!).backgroundColor);
		const style = getComputedStyle(ico);
		const circle = over(rgba(style.backgroundColor), surface);
		const symbol = over(rgba(style.color), circle);
		const [light, dark] = [lum(symbol), lum(circle)].sort((a, b) => b - a);
		const symbolColor = tone === 'muted' ? 'var(--text-muted)' : `var(--${tone})`;
		const fill = tone === 'muted' ? 'color-mix(in srgb,var(--text) 5%,transparent)' : `color-mix(in srgb,var(--${tone}) 12%,transparent)`;
		return {
			tone,
			color: style.color === resolve(symbolColor, 'color'),
			fill: style.backgroundColor === resolve(fill, 'backgroundColor'),
			svg: getComputedStyle(ico.querySelector('svg')!).color === style.color,
			contrast: (light + 0.05) / (dark + 0.05),
			// The texts may take more lines: what stays is the circle and the line where the title starts
			place: [ico, head.querySelector('h1')!].map((one) => Math.round(one.getBoundingClientRect().top - head.getBoundingClientRect().top))
		};
	};

	for (const theme of ['light', 'dark'] as const) {
		it(`tints the circle of each status with the symbol and the tone of its badge, with AA contrast, and moves nothing between them (${theme})`, async () => {
			const page = await openFixture('StateHeadFixture', { theme, width: 1440 });
			try {
				const heads = [];
				for (const [status, tone] of [['waiting', 'muted'], ['running', 'info'], ['attention', 'warning'], ['done', 'success'], ['failed', 'danger']]) {
					const head = await page.raw.evaluate(read, status);
					expect(head, status).toMatchObject({ tone, color: true, fill: true, svg: true });
					expect(head.contrast, status).toBeGreaterThanOrEqual(4.5);
					heads.push(head.place);
				}
				expect(new Set(heads.map(String)).size).toBe(1);
			} finally {
				await page.close();
			}
		});
	}
});
