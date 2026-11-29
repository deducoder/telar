import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const CLEAR = 'rgba(0, 0, 0, 0)';
const NORMAL = '.t-actsheet>button:nth-of-type(2)';
const OFF = '.t-actsheet>button.is-off';
const DANGER = '.t-actsheet>button.danger';

const background = async (page: Page, selector: string) => (await page.style(selector, ['backgroundColor'])).backgroundColor;

/** The color the browser computes for a share of a token over nothing, to compare with what a piece paints. */
const tint = (page: Page, token: 'text' | 'danger', share: number) =>
	page.evaluate<string>(`(() => {
		const probe = document.createElement('i');
		probe.style.background = 'color-mix(in srgb, var(--${token}) ${share}%, transparent)';
		document.querySelector('.telar').append(probe);
		const color = getComputedStyle(probe).backgroundColor;
		probe.remove();
		return color;
	})()`);

/** The background while the mouse holds the button down. It leaves without releasing over it, so nothing is chosen. */
async function held(page: Page, selector: string) {
	await page.raw.hover(selector);
	await page.raw.mouse.down();
	const color = await background(page, selector);
	await page.raw.mouse.move(1, 1);
	await page.raw.mouse.up();
	return color;
}

async function sheet(options: { theme: string; touch?: boolean }) {
	const page = await openFixture('ActionSheetFixture', { ...options, width: 360, height: 760, props: { states: true } });
	await page.raw.waitForSelector(DANGER);
	// The sheet rises for 400 ms: the pointer has to find the options where they stay.
	await page.raw.waitForTimeout(500);
	return page;
}

for (const theme of behaviorThemes) {
	describe(`action sheet option states (${theme})`, () => {
		it('marks the option that is pressed, and a destructive one in red', async () => {
			const page = await sheet({ theme });
			try {
				expect(await held(page, NORMAL)).toBe(await tint(page, 'text', 12));
				expect(await held(page, DANGER)).toBe(await tint(page, 'danger', 16));
			} finally {
				await page.close();
			}
		});

		it('does not mark an option that is off', async () => {
			const page = await sheet({ theme });
			try {
				await page.raw.hover(OFF);
				expect(await background(page, OFF)).toBe(CLEAR);
				expect(await held(page, OFF)).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});

		it('shows the option under the pointer, and a destructive one in red', async () => {
			const page = await sheet({ theme });
			try {
				await page.raw.hover(NORMAL);
				expect(await background(page, NORMAL)).toBe(await tint(page, 'text', 6));
				await page.raw.hover(DANGER);
				expect(await background(page, DANGER)).toBe(await tint(page, 'danger', 8));
			} finally {
				await page.close();
			}
		});

		it('leaves no hover stuck on a touch screen', async () => {
			const page = await sheet({ theme, touch: true });
			try {
				await page.raw.hover(NORMAL);
				expect(await background(page, NORMAL)).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});

		it('shows no focus ring when a finger opens it, and the ring of the data rows once the keyboard is used', async () => {
			const page = await openFixture('ActionSheetFixture', { theme, width: 360, height: 760, touch: true, props: { closed: true, states: true } });
			try {
				await page.raw.tap('button[aria-haspopup="dialog"]');
				await page.raw.waitForFunction(() => document.activeElement?.textContent === 'First');
				await page.raw.waitForTimeout(500);
				const ring = () =>
					page.evaluate<{ style: string; width: string; color: string; offset: string; line: string }>(`(() => {
						const at = getComputedStyle(document.activeElement);
						const probe = document.createElement('i');
						probe.style.color = 'var(--line-strong)';
						document.querySelector('.telar').append(probe);
						const line = getComputedStyle(probe).color;
						probe.remove();
						return { style: at.outlineStyle, width: at.outlineWidth, color: at.outlineColor, offset: at.outlineOffset, line };
					})()`);
				const quiet = await ring();
				expect(quiet.style === 'none' || quiet.width === '0px').toBe(true);
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Shift+Tab');
				const shown = await ring();
				expect(shown.style).toBe('solid');
				expect(shown.color).toBe(shown.line);
				expect(parseFloat(shown.offset)).toBeLessThan(0);
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`desktop menu option states (${theme})`, () => {
		const OPTION = '.t-menu [role="menuitem"]:not(.danger)';
		const REMOVE = '.t-menu [role="menuitem"].danger';

		async function menu(props: Record<string, unknown>) {
			const page = await openFixture('MenuFixture', { theme, width: 1280, height: 760, props });
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu');
			// It unfolds from its button: the pointer has to find the options where they stay.
			await page.raw.waitForTimeout(500);
			return page;
		}

		it('marks the option that is pressed, and a destructive one in red', async () => {
			const page = await menu({ danger: true });
			try {
				expect(await held(page, OPTION)).toBe(await tint(page, 'text', 12));
				expect(await held(page, REMOVE)).toBe(await tint(page, 'danger', 16));
			} finally {
				await page.close();
			}
		});

		it('shows a destructive option under the pointer in red', async () => {
			const page = await menu({ danger: true });
			try {
				await page.raw.hover(REMOVE);
				expect(await background(page, REMOVE)).toBe(await tint(page, 'danger', 8));
			} finally {
				await page.close();
			}
		});

		it('does not mark an option that is off when it is pressed', async () => {
			const page = await menu({ off: 'short' });
			try {
				expect(await held(page, '.t-menu button.is-off')).toBe(CLEAR);
			} finally {
				await page.close();
			}
		});
	});
}
