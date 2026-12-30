import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

/** What a notice with an action looks like: its box, its letters and where its content and its arrow go. */
const look = (id: string) => {
	const one = document.getElementById(id)!;
	const style = getComputedStyle(one);
	const box = one.getBoundingClientRect();
	const at = (selector: string) => {
		const inner = one.querySelector(selector)!.getBoundingClientRect();
		return [Math.round(inner.left - box.left), Math.round(inner.top - box.top)];
	};
	return {
		width: box.width,
		height: box.height,
		padding: style.padding,
		font: [style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight],
		color: style.color,
		align: style.textAlign,
		background: style.backgroundColor,
		border: [style.borderTopWidth, style.borderTopStyle],
		radius: style.borderRadius,
		icon: at('.t-ico'),
		text: at('span'),
		arrow: at('.chev')
	};
};

for (const theme of ['light', 'dark'] as const) {
	describe(`a notice that acts in the page (${theme})`, () => {
		const open = () => openFixture('NoticeActionFixture', { theme, width: 390, height: 700 });

		it('is a button that looks like the notice that is a link: full width, its text on the left, the arrow at the end and nothing of the browser', async () => {
			const page = await open();
			try {
				const [link, button] = await page.raw.evaluate(`[(${look})('link'), (${look})('button')]`) as ReturnType<typeof look>[];
				expect(button).toEqual(link);
				// As wide as the column it is in, without its padding.
				expect(button.width).toBe(await page.raw.evaluate(() => {
					const column = document.getElementById('button')!.parentElement!;
					const style = getComputedStyle(column);
					return column.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
				}));
				expect(button.align).toBe('start');
				expect(button.border[0]).toBe('0px');
			} finally {
				await page.close();
			}
		});

	});
}

for (const theme of behaviorThemes) {
	describe(`a notice that acts in the page, as it is used (${theme})`, () => {
		const open = () => openFixture('NoticeActionFixture', { theme, width: 390, height: 700 });

		it('takes the same hover and pressed as the notice that is a link', async () => {
			const page = await open();
			try {
				const shade = (id: string, state: string) =>
					page.raw.evaluate(
						([id, state]) => {
							const one = document.getElementById(id)!;
							one.classList.add(state);
							const shadow = getComputedStyle(one).boxShadow;
							one.classList.remove(state);
							return shadow;
						},
						[id, state]
					);
				for (const state of ['is-hover', 'is-active']) {
					expect(await shade('button', state), state).toBe(await shade('link', state));
					expect(await shade('button', state), state).not.toBe('none');
				}
				await page.raw.hover('#button');
				const hovered = await page.style('#button', ['boxShadow']);
				await page.raw.hover('#link');
				expect(hovered).toEqual(await page.style('#link', ['boxShadow']));
			} finally {
				await page.close();
			}
		});

		it('is seen at half, with no hover, while it is disabled, and a touch does nothing', async () => {
			const page = await open();
			try {
				expect(await page.style('#disabled', ['opacity', 'cursor'])).toEqual({ opacity: '0.5', cursor: 'not-allowed' });
				await page.raw.hover('#disabled');
				expect((await page.style('#disabled', ['boxShadow'])).boxShadow).toBe('none');
				await page.raw.click('#disabled', { force: true });
				expect(await page.raw.evaluate(() => (window as unknown as { __clicks: string[] }).__clicks)).toEqual([]);
			} finally {
				await page.close();
			}
		});

		it('keeps its color while it waits, without its arrow, and does not answer the pointer', async () => {
			const page = await open();
			try {
				const color = async (id: string) => [await page.style(`#${id}`, ['opacity', 'color', 'backgroundColor']), await page.style(`#${id} > .t-ico`, ['color']), await page.style(`#${id} b`, ['color'])];
				expect(await color('busy')).toEqual(await color('button'));
				expect((await page.style('#busy', ['opacity'])).opacity).toBe('1');
				expect(await page.style('#busy .chev', ['opacity', 'visibility'])).toEqual({ opacity: '0', visibility: 'hidden' });
				expect((await page.rect('#busy')).height).toBe((await page.rect('#button')).height);
				await page.raw.hover('#busy');
				expect(await page.style('#busy', ['boxShadow', 'cursor'])).toEqual({ boxShadow: 'none', cursor: 'default' });
				for (const state of ['is-hover', 'is-active']) {
					await page.raw.locator('#busy').evaluate((one, state) => one.classList.add(state), state);
					expect((await page.style('#busy', ['boxShadow'])).boxShadow, state).toBe('none');
				}
			} finally {
				await page.close();
			}
		});

		it('shows its focus ring when the keyboard reaches it, as the notice that is a link', async () => {
			const page = await open();
			try {
				// From the start of the page, the keyboard reaches the link first and then the button.
				const ring = async () => {
					await page.raw.keyboard.press('Tab');
					return page.raw.evaluate(() => {
						const style = getComputedStyle(document.activeElement!);
						return { id: document.activeElement!.id, outline: [style.outlineStyle, style.outlineWidth, style.outlineColor, style.outlineOffset] };
					});
				};
				const link = await ring();
				const button = await ring();
				expect(link.id).toBe('link');
				expect(button.id).toBe('button');
				expect(button.outline).toEqual(link.outline);
				expect(button.outline[0]).toBe('solid');
			} finally {
				await page.close();
			}
		});
	});
}

describe('the tones of a notice', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`paints success and danger in the color of its tone over its tint (${theme})`, async () => {
			const page = await openFixture('NoticeActionFixture', { theme, width: 390, height: 700 });
			try {
				const paint = (tone: string) =>
					page.raw.evaluate((tone) => {
						const holder = document.createElement('div');
						holder.innerHTML = `<div class="t-notice t-notice--${tone}"><svg class="t-ico"></svg><span><b>Texto</b>Más</span></div><i style="color:var(--success)"></i><i style="color:var(--danger)"></i>`;
						document.querySelector('.telar')!.append(holder);
						const color = (selector: string) => getComputedStyle(holder.querySelector(selector)!).color;
						const found = { fill: getComputedStyle(holder.querySelector('.t-notice')!).backgroundColor, icon: color('svg'), title: color('b'), success: color('i'), danger: color('i + i') };
						holder.remove();
						return found;
					}, tone);
				for (const tone of ['success', 'danger'] as const) {
					const now = await paint(tone);
					expect([now.icon, now.title], tone).toEqual([now[tone], now[tone]]);
					expect(now.fill, tone).not.toBe('rgba(0, 0, 0, 0)');
				}
			} finally {
				await page.close();
			}
		});
	}
});
