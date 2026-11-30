import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** The next control the keyboard reaches. WebKit skips links with Tab alone. */
const tab = (page: Page) => page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');

/** Where the focus is, and the ring it paints. */
const focused = (page: Page) =>
	page.raw.evaluate(() => {
		const one = document.activeElement as HTMLElement;
		const style = getComputedStyle(one);
		const piece = one.closest('[data-name]')?.getAttribute('data-name') ?? '';
		return { piece, ring: [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' ') };
	});

for (const theme of behaviorThemes) {
	describe(`the focus ring of the pieces without a fill of their own (${theme})`, () => {
		it('is the 1.5 line of Telar, 2 away, on every stop of the keyboard, and a layer can still keep it quiet', async () => {
			const page = await openFixture('FocusRingFixture', { theme });
			try {
				const expected = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px';
					const style = getComputedStyle(probe);
					const ring = [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' ');
					probe.remove();
					return ring;
				});
				const stops: { piece: string; ring: string }[] = [];
				// The eleven pieces below and the two inputs among them
				for (let i = 0; i < 13; i++) {
					await tab(page);
					stops.push(await focused(page));
				}
				// The input of the field stepper and of the password have their own mark: the box they are in
				const inputs = await page.raw.locator('[data-name] input:not([type="file"],[type="hidden"])').count();
				expect(inputs).toBe(2);
				const pieces = ['stepper', 'stepper', 'small stepper', 'small stepper', 'field stepper', 'field stepper', 'field button', 'empty upload', 'upload with image', 'notice', 'social link'];
				const rings = stops.filter((stop) => stop.ring.startsWith('solid') || stop.ring.startsWith('auto'));
				expect(rings).toEqual(pieces.map((piece) => ({ piece, ring: expected })));

				// The first control a layer focuses by script is marked data-quiet until a key is pressed
				for (const selector of ['[data-name="social link"] a', '[data-name="stepper"] button', '[data-name="field button"] button', '[data-name="empty upload"] button', '[data-name="notice"]']) {
					await page.raw.locator(selector).first().evaluate((el: HTMLElement) => {
						el.setAttribute('data-quiet', '');
						el.blur();
						el.focus();
					});
					expect((await focused(page)).ring, selector).toMatch(/^none /);
				}
			} finally {
				await page.close();
			}
		});
	});
}
