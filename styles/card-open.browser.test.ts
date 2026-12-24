import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

/** The colors a card takes: at rest, under the pointer and pressed, as the page computes them. */
const fills = (page: FixturePage) =>
	page.evaluate(() => {
		const box = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		const [rest, hover, pressed] = ['var(--surface-alt)', 'color-mix(in srgb,var(--surface-alt) 94%,var(--state-to))', 'color-mix(in srgb,var(--surface-alt) 88%,var(--state-to))'].map((color) => {
			box.style.backgroundColor = color;
			return getComputedStyle(box).backgroundColor;
		});
		box.remove();
		return { rest, hover, pressed };
	});

for (const theme of behaviorThemes) {
	describe(`a card that opens its detail whole (${theme})`, () => {
		const open = (touch = false) => openFixture('CardOpenStyleFixture', { theme, width: 390, height: 600, touch });
		const fill = async (page: FixturePage, card: string) => {
			await page.settled();
			return (await page.style(card, ['backgroundColor'])).backgroundColor;
		};

		it('changes the fill of the whole card with the pointer over it and pressed, and not from its options', async () => {
			const page = await open();
			try {
				const { rest, hover, pressed } = await fills(page);
				expect(new Set([rest, hover, pressed]).size).toBe(3);
				await page.raw.mouse.move(0, 0);
				expect(await fill(page, '#open')).toBe(rest);
				// Over its content, which is not the link by itself
				const text = await page.rect('#text');
				await page.raw.mouse.move(text.left + 20, text.top + 12);
				await expect.poll(() => fill(page, '#open')).toBe(hover);
				await page.raw.mouse.down();
				await expect.poll(() => fill(page, '#open')).toBe(pressed);
				await page.raw.mouse.up();
				const options = await page.rect('#options');
				await page.raw.mouse.move(options.left + 20, options.top + 20);
				await expect.poll(() => fill(page, '#open')).toBe(rest);
				await page.raw.mouse.down();
				expect(await fill(page, '#open')).toBe(rest);
				await page.raw.mouse.up();
			} finally {
				await page.close();
			}
		});

		it('leaves the fill of a card that is only read as it is', async () => {
			const page = await open();
			try {
				const card = await page.rect('#read');
				await page.raw.mouse.move(card.left + 20, card.bottom - 30);
				expect(await fill(page, '#read')).toBe((await fills(page)).rest);
			} finally {
				await page.close();
			}
		});

		it('changes it with --motion-fast and --ease-out', async () => {
			const page = await open();
			try {
				const [duration, curve] = [await page.variable('.telar', '--motion-fast'), await page.variable('.telar', '--ease-out')];
				const got = await page.style('#open', ['transitionProperty', 'transitionDuration', 'transitionTimingFunction']);
				const flat = (value: string) => value.replace(/\s/g, '').replace(/(^|[(,])\./g, '$10.');
				expect(got.transitionProperty).toBe('background-color');
				expect(parseFloat(got.transitionDuration) * 1000).toBeCloseTo(parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000), 3);
				expect(flat(got.transitionTimingFunction)).toBe(flat(curve));
			} finally {
				await page.close();
			}
		});

		it('takes a touch on its options within 44, though they look 40', async () => {
			const page = await open(true);
			try {
				const box = await page.rect('#options');
				expect([box.width, box.height]).toEqual([40, 40]);
				const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
				const hit = await page.raw.evaluate((points) => points.map(([x, y]) => document.elementFromPoint(x, y)?.id), [[x, box.top - 1.5], [x, box.bottom + 1.5], [box.left - 1.5, y], [box.right + 1.5, y]]);
				expect(hit).toEqual(['options', 'options', 'options', 'options']);
			} finally {
				await page.close();
			}
		});

		it('looks as text, with the ring of Telar around the whole card when its link has the focus', async () => {
			const page = await open();
			try {
				const { color } = await page.style('#read h4', ['color']);
				expect(await page.style('#link', ['color', 'textDecorationLine'])).toEqual({ color, textDecorationLine: 'none' });
				// What the engine makes of a line of 1.5, which it rounds to the pixels of its screen
				const ring = await page.evaluate(() => {
					const box = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					box.style.outline = '1.5px solid var(--line-strong)';
					const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(box);
					box.remove();
					return { outlineStyle, outlineWidth, outlineColor };
				});
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				expect(await page.evaluate(() => document.activeElement?.id)).toBe('link');
				expect(await page.style('#open', ['outlineStyle', 'outlineWidth', 'outlineOffset', 'outlineColor'])).toEqual({ ...ring, outlineOffset: '2px' });
			} finally {
				await page.close();
			}
		});
	});
}
