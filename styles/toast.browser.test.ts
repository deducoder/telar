import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// `ok` and `error` are the names of success and danger until v0.16.0
const TONES = { success: '--success', info: '--info', warning: '--warning', danger: '--danger', ok: '--success', error: '--danger' } as const;

for (const theme of ['light', 'dark']) {
	describe(`a toast as a compact pill (${theme})`, () => {
		const open = () => openFixture('ToastPillFixture', { theme, width: 390, height: 400 });

		it('is 48 high and as wide as its icon and its text, centered where it is drawn, with 16 before the icon and 20 after the text', async () => {
			const page = await open();
			try {
				for (const tone of Object.keys(TONES)) {
					const size = await page.raw.evaluate((tone) => {
						const toast = document.getElementById(`toast-${tone}`)!;
						const icon = toast.querySelector('svg')!.getBoundingClientRect();
						const text = toast.querySelector('span')!;
						const range = document.createRange();
						range.selectNodeContents(text);
						const box = toast.getBoundingClientRect();
						const column = toast.parentElement!.getBoundingClientRect();
						const inner = parseFloat(getComputedStyle(toast.parentElement!).paddingLeft);
						return { centered: Math.abs(box.left - column.left - inner - (column.right - inner - box.right)), height: box.height, width: box.width, icon: [icon.width, icon.height], before: icon.left - box.left, after: box.right - range.getBoundingClientRect().right, gap: text.getBoundingClientRect().left - icon.right };
					}, tone);
					expect(size.height, tone).toBe(48);
					expect(size.centered, tone).toBeLessThanOrEqual(0.5);
					expect(size.icon, tone).toEqual([20, 20]);
					expect(size.before, tone).toBe(16);
					expect(Math.abs(size.after - 20), tone).toBeLessThanOrEqual(0.5);
					expect(size.width, tone).toBeLessThan(358);
				}
			} finally {
				await page.close();
			}
		});

		it('draws its surface itself at rest, and while it moves with three pieces: two halves of a circle of 48 with its line and the stretch between them', async () => {
			const page = await open();
			try {
				for (const tone of Object.keys(TONES)) {
					const read = () =>
						page.raw.evaluate((tone) => {
							const toast = document.getElementById(`toast-${tone}`)!;
							const box = toast.getBoundingClientRect();
							const own = getComputedStyle(toast);
							const pieces = [...toast.querySelectorAll('.t-toast-end, .t-toast-mid')].map((one) => {
								const rect = one.getBoundingClientRect();
								const style = getComputedStyle(one);
								return { left: rect.left - box.left, right: box.right - rect.right, top: rect.top - box.top, size: [rect.width, rect.height], display: style.display, radius: style.borderRadius, clip: style.clipPath, line: style.boxShadow, fill: style.backgroundColor, events: style.pointerEvents, z: style.zIndex };
							});
							return { pieces, fill: own.backgroundColor, line: own.boxShadow, raised: getComputedStyle(toast.parentElement!).getPropertyValue('--surface-raised') };
						}, tone);
					const rest = await read();
					expect(rest.pieces.map((one) => one.display), tone).toEqual(['none', 'none', 'none']);
					expect(rest.line, tone).toMatch(/0px 0px 0px 1px$/);
					const color = rest.line.replace(/ 0px 0px 0px 1px$/, '');
					const fill = rest.fill;
					await page.raw.evaluate((tone) => document.getElementById(`toast-${tone}`)!.classList.add('is-moving'), tone);
					const moving = await read();
					// Its own surface goes: the pieces draw it.
					expect(moving.fill, tone).toBe('rgba(0, 0, 0, 0)');
					expect(moving.line, tone).toBe('none');
					const [start, mid, end] = moving.pieces;
					for (const one of [start, end]) {
						expect(one.size, tone).toEqual([50, 50]);
						expect(one.top, tone).toBe(-1);
						expect(one.radius, tone).toBe('50%');
						expect(one.line, tone).toBe(`${color} 0px 0px 0px 1px inset`);
					}
					expect(start.left, tone).toBe(-1);
					// Each half goes 1 px past the middle of the circle: where they meet, the page never shows between them.
					expect(start.clip, tone).toBe('inset(0px 24px 0px 0px)');
					expect(end.right, tone).toBe(-1);
					expect(end.clip, tone).toBe('inset(0px 0px 0px 24px)');
					// The stretch goes under the halves, 1 into each, with the line above and below.
					expect([mid.left, mid.right, mid.top, mid.size[1]], tone).toEqual([23, 23, -1, 50]);
					expect(mid.line, tone).toBe(`${color} 0px 1px 0px 0px inset, ${color} 0px -1px 0px 0px inset`);
					for (const one of moving.pieces) {
						expect(one.fill, tone).toBe(fill);
						expect(one.events, tone).toBe('none');
						// Under its icon and its text.
						expect(one.z, tone).toBe('-1');
					}
					// Folded by --t-toast-fold, each half goes in by --t-end, as much is cut from each side of the stretch, which is never scaled, and
					// the icon goes by --t-shift.
					const folded = await page.raw.evaluate((tone) => {
						const toast = document.getElementById(`toast-${tone}`)!;
						toast.style.setProperty('--t-toast-fold', '0.5');
						for (const end of toast.querySelectorAll<HTMLElement>('.t-toast-end, .t-toast-mid')) end.style.setProperty('--t-end', '40px');
						toast.querySelector<SVGElement>('.t-ico')!.style.setProperty('--t-shift', '30px');
						const read = (selector: string, name: 'translate' | 'scale' | 'clipPath') => [...toast.querySelectorAll(selector)].map((one) => getComputedStyle(one)[name]);
						const seen = { ends: read('.t-toast-end', 'translate'), mid: [...read('.t-toast-mid', 'scale'), ...read('.t-toast-mid', 'clipPath')], icon: read('.t-ico', 'translate') };
						toast.style.removeProperty('--t-toast-fold');
						return seen;
					}, tone);
					expect(folded, tone).toEqual({ ends: ['20px', '-20px'], mid: ['none', 'inset(0px 20px)'], icon: ['15px'] });
					await page.raw.evaluate((tone) => document.getElementById(`toast-${tone}`)!.classList.remove('is-moving'), tone);
				}
			} finally {
				await page.close();
			}
		});

		it('lies on the raised surface with its line of 1, and carries its tone in its icon and its letters, readable at 4.5:1 at least', async () => {
			const page = await open();
			try {
				for (const [tone, token] of Object.entries(TONES)) {
					const look = await page.raw.evaluate(
						([tone, token]) => {
							const probe = (value: string) => {
								const one = document.createElement('i');
								one.style.color = value;
								document.querySelector('.telar')!.append(one);
								const color = getComputedStyle(one).color;
								one.remove();
								return color;
							};
							const toast = document.getElementById(`toast-${tone}`)!;
							const style = getComputedStyle(toast);
							return {
								background: style.backgroundColor,
								raised: probe('var(--surface-raised)'),
								shadow: style.boxShadow,
								line: probe('var(--line)'),
								tone: probe(`var(${token})`),
								text: getComputedStyle(toast.querySelector('span')!).color,
								icon: getComputedStyle(toast.querySelector('svg')!).color
							};
						},
						[tone, token]
					);
					expect(look.background, tone).toBe(look.raised);
					expect(look.shadow, tone).toBe(`${look.line} 0px 0px 0px 1px`);
					expect(look.text, tone).toBe(look.tone);
					expect(look.icon, tone).toBe(look.tone);
					const rgb = (color: string) => color.match(/[\d.]+/g)!.slice(0, 3).map(Number);
					const lum = (color: string) => {
						const [r, g, b] = rgb(color).map((v) => {
							const c = v / 255;
							return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
						});
						return 0.2126 * r + 0.7152 * g + 0.0722 * b;
					};
					const [hi, lo] = [lum(look.text), lum(look.background)].sort((a, b) => b - a);
					expect((hi + 0.05) / (lo + 0.05), tone).toBeGreaterThanOrEqual(4.5);
				}
			} finally {
				await page.close();
			}
		});
	});
}
