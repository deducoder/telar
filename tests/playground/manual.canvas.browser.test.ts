import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
/** A page of components whose last section is Rules: where the white band showed on the iPhone. */
const PAGE = 'components/selection';

/**
 * What the browser paints past the end of the page (the bounce of Safari, the area under its bars): the canvas takes the
 * background of `html`, or of `body` when `html` has none, and is white when neither has one. Beside it, the background of
 * the theme (the `.telar` root, which is `--surface`), the `color-scheme` of the document and the `theme-color` of its bars.
 */
const canvas = (page: Page) =>
	page.evaluate(() => {
		const clear = (color: string) => color === 'transparent' || color === 'rgba(0, 0, 0, 0)';
		const root = getComputedStyle(document.documentElement);
		const body = getComputedStyle(document.body).backgroundColor;
		const painted = !clear(root.backgroundColor) ? root.backgroundColor : !clear(body) ? body : 'rgb(255, 255, 255)';
		const theme = document.querySelector('#app > .telar')!;
		const probe = document.createElement('div');
		probe.style.color = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.content ?? 'transparent';
		theme.append(probe);
		const bars = getComputedStyle(probe).color;
		probe.remove();
		return { painted, surface: getComputedStyle(theme).backgroundColor, scheme: root.colorScheme, bars };
	});

/** The canvas is the theme's: the same colour as `--surface`, the mode's `color-scheme` and Safari's bars of the same colour. */
async function expectTheme(page: Page, mode: 'light' | 'dark') {
	const seen = await canvas(page);
	expect(seen.painted, mode).toBe(seen.surface);
	expect(seen.bars, mode).toBe(seen.surface);
	expect(seen.scheme, mode).toBe(mode);
	return seen.surface;
}

const ready = (page: Page) => page.waitForSelector('html[data-ready="1"]');

describe('the background past the end of a page of the manual', () => {
	it('is the background of the theme the address asks for, light or dark, at the end of the page', async () => {
		const surfaces: string[] = [];
		for (const mode of ['light', 'dark'] as const) {
			const page = await openManual(PAGE, { ...PHONE, theme: mode });
			try {
				await page.raw.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
				surfaces.push(await expectTheme(page.raw, mode));
			} finally {
				await page.close();
			}
		}
		expect(surfaces[0]).not.toBe(surfaces[1]);
	}, 60000);

	it('follows the system while nothing is chosen, also when the system changes', async () => {
		const page = await openManual(PAGE, { ...PHONE, theme: 'dark', askTheme: false });
		try {
			await expectTheme(page.raw, 'dark');
			await page.raw.emulateMedia({ colorScheme: 'light' });
			// The page hears the change of the system in an event of its own: what it paints is read once that event is over
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			await expectTheme(page.raw, 'light');
		} finally {
			await page.close();
		}
	}, 60000);

	it('follows the choice of the button, and the saved choice after a reload, over the system', async () => {
		const page = await openManual(PAGE, { ...PHONE, theme: 'light', askTheme: false });
		try {
			await expectTheme(page.raw, 'light');
			await page.raw.locator('button[aria-label="Usar tema oscuro"]').tap();
			// The page hears the tap a while after it is given
			await expect.poll(async () => (await canvas(page.raw)).scheme).toBe('dark');
			await expectTheme(page.raw, 'dark');
			await page.raw.reload();
			await ready(page.raw);
			await expectTheme(page.raw, 'dark');
		} finally {
			await page.close();
		}
	}, 60000);

	it('is the background of the theme on an example full screen too', async () => {
		for (const mode of ['light', 'dark'] as const) {
			const page = await openManual(PAGE, { ...PHONE, theme: mode });
			try {
				await page.raw.goto(page.raw.url().replace(/\?.*/, `?screen=${PAGE}/switch&theme=${mode}`));
				await ready(page.raw);
				await page.raw.waitForSelector('[data-screen]');
				await expectTheme(page.raw, mode);
			} finally {
				await page.close();
			}
		}
	}, 60000);
});
