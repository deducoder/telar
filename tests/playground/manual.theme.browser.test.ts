import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const themes = ['light', 'dark'] as const;
type Theme = (typeof themes)[number];
const other = (theme: Theme): Theme => (theme === 'light' ? 'dark' : 'light');
const surfaces: Record<Theme, string> = { light: 'rgb(249, 244, 238)', dark: 'rgb(20, 18, 16)' };

// The foundations pages that draw examples in a frame of their own, and how many each one draws
const framed = [
	['accessibility', 3],
	['iconography', 1],
	['layout', 3],
	['motion', 2],
	['space', 2],
	['type-scale', 1],
	['typography', 1]
] as const;

const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
const everyPage = (readdirSync(root, { recursive: true }) as string[])
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace(/\.svelte$/, ''))
	.sort();

/** A few pages at a time: a slow machine does not get to the end of them all in the time of a test. */
const groups = Array.from({ length: Math.ceil(everyPage.length / 8) }, (_, at) => everyPage.slice(at * 8, (at + 1) * 8));

/** The frames of the examples of the page that is open: the theme each one draws, what it is painted with, its outline and the label it puts over its example. */
const frames = (page: Page) =>
	page.$$eval('main [data-pane], main [data-panel]', (nodes) =>
		nodes.map((node) => {
			const live = getComputedStyle(node);
			return {
				theme: node.getAttribute('data-theme'),
				name: node.getAttribute('data-pane') ?? node.getAttribute('data-panel'),
				background: live.backgroundColor,
				border: `${live.borderTopWidth} ${live.borderTopStyle}`,
				rounded: parseFloat(live.borderTopLeftRadius) > 0,
				labels: [...node.querySelectorAll(':scope > span')].filter((span) => /^(Claro|Oscuro)$/.test(span.textContent!.trim())).length
			};
		})
	);

const drawn = (theme: Theme, count: number) => Array.from({ length: count }, () => ({ theme, name: theme, background: surfaces[theme], border: '1px solid', rounded: true, labels: 0 }));

const button = (page: Page, to: Theme) => page.getByRole('button', { name: to === 'dark' ? 'Usar tema oscuro' : 'Usar tema claro' });

/** Every example of the page is there once, drawn in `theme`. */
async function expectDrawnIn(page: Page, theme: Theme, count: number) {
	await expect.poll(() => frames(page)).toEqual(drawn(theme, count));
}

describe('an example of the manual is drawn once, in the theme in use', () => {
	for (const [path, count] of framed) {
		for (const theme of themes) {
			it(`foundations/${path} opened in ${theme} draws each of its ${count} examples once, in ${theme}, in its frame and with no name of a theme over it`, async () => {
				const page = await openManual(`foundations/${path}`, { width: 1440, height: 900, theme });
				try {
					await expectDrawnIn(page.raw, theme, count);
					const names = await page.raw.$$eval('main [data-example]', (nodes) => nodes.map((node) => node.getAttribute('data-example')));
					expect(names).toEqual([...new Set(names)]);
				} finally {
					await page.close();
				}
			}, 90000);
		}

		it(`foundations/${path} changes its examples with the theme button, there and back`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				for (const theme of ['dark', 'light'] as const) {
					await button(page.raw, theme).tap();
					await expectDrawnIn(page.raw, theme, count);
				}
			} finally {
				await page.close();
			}
		}, 90000);
	}

	it('looks at every page of the manual', () => {
		expect(everyPage.length).toBeGreaterThan(30);
		expect(groups.flat()).toEqual(everyPage);
	});

	it.each(themes.flatMap((theme) => groups.map((pages) => ({ theme, pages, first: pages[0], last: pages.at(-1)! }))))('draws nothing in the other theme on any page from $first to $last, in $theme', async ({ theme, pages, first }) => {
		const page = await openManual(first, { width: 1440, height: 900, theme });
		try {
			for (const path of pages) {
				await page.raw.goto(new URL(`?doc=${path}&theme=${theme}`, page.raw.url()).href);
				await page.raw.waitForSelector('html[data-ready="1"]');
				const strays = await page.raw.evaluate((wrong) => [...document.querySelectorAll(`main [data-theme="${wrong}"]`)].map((node) => node.outerHTML.slice(0, 120)), other(theme));
				expect(strays, `${path} in ${theme}`).toEqual([]);
				// No page draws the screen of a device: the only window is the one of a piece drawn open, which fills the box of its example with no frame of a phone
				expect(await page.raw.locator('main iframe:not([data-stage] iframe[data-file])').count(), path).toBe(0);
				const windows = await page.raw.locator('main iframe').evaluateAll((all) => all.map((one) => {
					const { borderTopWidth, borderTopLeftRadius, boxShadow } = getComputedStyle(one);
					const stage = one.parentElement!;
					return { alone: stage.children.length === 1, rest: stage.clientWidth - one.clientWidth + stage.clientHeight - one.clientHeight, borderTopWidth, borderTopLeftRadius, boxShadow };
				}));
				for (const one of windows) expect(one, path).toEqual({ alone: true, rest: 0, borderTopWidth: '0px', borderTopLeftRadius: '0px', boxShadow: 'none' });
			}
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the examples of the manual follow whatever decides the theme', () => {
	it('keeps the choice of the person after a reload', async () => {
		const page = await openManual('foundations/accessibility', { width: 1440, height: 900, theme: 'light', askTheme: false });
		try {
			await expectDrawnIn(page.raw, 'light', 3);
			await button(page.raw, 'dark').click();
			await expectDrawnIn(page.raw, 'dark', 3);
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]');
			await expectDrawnIn(page.raw, 'dark', 3);
		} finally {
			await page.close();
		}
	}, 60000);

	it('follows the system while nothing is chosen, also when the system changes', async () => {
		const page = await openManual('foundations/accessibility', { width: 1440, height: 900, theme: 'dark', askTheme: false });
		try {
			await expectDrawnIn(page.raw, 'dark', 3);
			await page.raw.emulateMedia({ colorScheme: 'light' });
			await expectDrawnIn(page.raw, 'light', 3);
		} finally {
			await page.close();
		}
	}, 60000);

	it('adds no step to the history of the browser when the theme changes, so Back leaves the page', async () => {
		const page = await openManual('foundations/accessibility', { width: 1440, height: 900, theme: 'light' });
		try {
			const steps = await page.raw.evaluate(() => history.length);
			for (const theme of ['dark', 'light'] as const) {
				await button(page.raw, theme).click();
				await expectDrawnIn(page.raw, theme, 3);
			}
			expect(await page.raw.evaluate(() => history.length)).toBe(steps);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the screen of In action with the theme button and keeps the width the person picked', async () => {
		const page = await openManual('foundations/layout', { width: 1440, height: 900, theme: 'light' });
		try {
			await page.raw.locator('[data-in-action] .t-pill', { hasText: /^768$/ }).click();
			const screen = () => page.raw.$$eval('[data-example="in-action"] .vp', (nodes) => nodes.map((node) => [getComputedStyle(node).backgroundColor, (node as HTMLElement).offsetWidth]));
			expect(await screen()).toEqual([[surfaces.light, 768]]);
			await button(page.raw, 'dark').click();
			await expect.poll(screen).toEqual([[surfaces.dark, 768]]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the mode of the manual in one movement, and asks for the colour of the bars of Safari at the start and again when it ends', async () => {
		const page = await openManual('foundations/radius', { width: 1440, height: 900, theme: 'light' });
		try {
			await page.raw.waitForSelector('button[aria-label="Usar tema oscuro"]');
			const seen = await page.raw.evaluate(async () => {
				const html = document.documentElement;
				const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!;
				// Each time the colour of the bars is written, whether the change was still going on
				const writes: boolean[] = ((window as unknown as { __writes: boolean[] }).__writes = []);
				new MutationObserver((records) => records.forEach(() => writes.push(html.hasAttribute('data-t-theme')))).observe(meta, { attributes: true });
				const since = Number(document.timeline.currentTime);
				document.querySelector<HTMLElement>('button[aria-label="Usar tema oscuro"]')!.click();
				let going: { page: boolean; icons: boolean; bars: string } | undefined;
				for (let tries = 0; tries < 300 && !going; tries++) {
					const moving = document.getAnimations().filter((one) => (one.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition') && (one.startTime === null || Number(one.startTime) >= since));
					const named = (pseudo: string) => moving.some((one) => (one.effect as KeyframeEffect).pseudoElement === pseudo);
					if (moving.length && html.hasAttribute('data-t-theme')) going = { page: named('::view-transition-old(root)'), icons: named('::view-transition-old(t-theme-old)') && named('::view-transition-new(t-theme-new)'), bars: meta.content };
					else await new Promise((done) => requestAnimationFrame(done));
				}
				while (html.hasAttribute('data-t-theme')) await new Promise((done) => requestAnimationFrame(done));
				// The last one comes when it ends
				for (let tries = 0; tries < 300 && writes.at(-1) !== false; tries++) await new Promise((done) => requestAnimationFrame(done));
				return { going };
			});
			await page.quiet();
			const { writes, bars } = await page.raw.evaluate(() => ({ writes: (window as unknown as { __writes: boolean[] }).__writes, bars: document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content }));
			expect(seen.going).toEqual({ page: true, icons: true, bars: 'rgb(20, 18, 16)' });
			expect(writes).toContain(true);
			expect(writes.at(-1)).toBe(false);
			expect(bars).toBe('rgb(20, 18, 16)');
		} finally {
			await page.close();
		}
	}, 60000);
});
