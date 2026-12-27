import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const CLEAR = 'rgba(0, 0, 0, 0)';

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

for (const theme of behaviorThemes) {
	describe(`the states of the options of a menu (${theme})`, () => {
		const OPTION = '.t-menu [role="menuitem"]:not(.danger)';
		const REMOVE = '.t-menu [role="menuitem"].danger';

		async function menu(props: Record<string, unknown>) {
			const page = await openFixture('MenuFixture', { theme, width: 1280, height: 760, props });
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu');
			// It moves from its button: the pointer has to find the options where they stay
			await page.raw.waitForFunction(atRest);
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
