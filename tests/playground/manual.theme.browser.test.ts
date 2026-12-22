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
	['desktop-screens', 7],
	['iconography', 1],
	['layout', 3],
	['motion', 2],
	['screen-flows', 13],
	['screens-and-order', 2],
	['space', 2],
	['type-scale', 1],
	['typography', 1]
] as const;

const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
const everyPage = (readdirSync(root, { recursive: true }) as string[])
	.filter((file) => file.endsWith('.svelte'))
	.map((file) => file.replace(/\.svelte$/, ''))
	.sort();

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

/** The screens in iframes: the theme each one is drawn in and what its root is painted with; nothing for one still loading. */
const screens = (page: Page) =>
	page.$$eval('main iframe', (nodes) =>
		nodes.map((node) => {
			const root = (node as HTMLIFrameElement).contentDocument?.querySelector('.telar');
			return root ? [root.getAttribute('data-theme'), root.ownerDocument.defaultView!.getComputedStyle(root).backgroundColor] : [];
		})
	);

/** The colors every element of every screen is painted with. */
const paint = (page: Page) =>
	page.$$eval('main iframe', (nodes) =>
		nodes.map((node) =>
			[...(node as HTMLIFrameElement).contentDocument!.querySelectorAll('.telar, .telar *')].map((one) => {
				const live = one.ownerDocument.defaultView!.getComputedStyle(one);
				return `${one.tagName} ${live.color} ${live.backgroundColor} ${live.borderTopColor}`;
			})
		)
	);

const button = (page: Page, to: Theme) => page.getByRole('button', { name: to === 'dark' ? 'Usar tema oscuro' : 'Usar tema claro' });

/** Every example of the page is there once, drawn in `theme`, and so are its screens. */
async function expectDrawnIn(page: Page, theme: Theme, count: number) {
	await expect.poll(() => frames(page)).toEqual(drawn(theme, count));
	// The screens load after the page: Desktop screens has seven, which can take more than the second a poll waits by default
	await expect.poll(async () => (await screens(page)).filter(([inside, background]) => inside !== theme || background !== surfaces[theme]), { timeout: 15000 }).toEqual([]);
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

	it('draws nothing in the other theme on any page of the manual, a component page included', async () => {
		expect(everyPage.length).toBeGreaterThan(30);
		for (const theme of themes) {
			const page = await openManual(everyPage[0], { width: 1440, height: 900, theme });
			try {
				for (const path of everyPage) {
					await page.raw.goto(new URL(`?doc=${path}&theme=${theme}`, page.raw.url()).href);
					await page.raw.waitForSelector('html[data-ready="1"]');
					const strays = await page.raw.evaluate((wrong) => [...document.querySelectorAll(`main [data-theme="${wrong}"], main [data-device="${wrong}"], main iframe[src$="theme=${wrong}"]`)].map((node) => node.outerHTML.slice(0, 120)), other(theme));
					expect(strays, `${path} in ${theme}`).toEqual([]);
				}
			} finally {
				await page.close();
			}
		}
	}, 180000);
});

describe('the examples of the manual follow whatever decides the theme', () => {
	it('keeps the choice of the person after a reload', async () => {
		const page = await openManual('foundations/screens-and-order', { width: 1440, height: 900, theme: 'light', askTheme: false });
		try {
			await expectDrawnIn(page.raw, 'light', 2);
			await button(page.raw, 'dark').click();
			await expectDrawnIn(page.raw, 'dark', 2);
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]');
			await expectDrawnIn(page.raw, 'dark', 2);
		} finally {
			await page.close();
		}
	}, 60000);

	it('follows the system while nothing is chosen, also when the system changes, and loads no screen in the other theme on the way', async () => {
		const page = await openManual('foundations/screens-and-order', { width: 1440, height: 900, theme: 'dark', askTheme: false });
		try {
			const asked: string[] = [];
			page.raw.on('request', (request) => {
				const query = new URL(request.url()).searchParams;
				if (query.has('fixture')) asked.push(query.get('theme')!);
			});
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]');
			await expectDrawnIn(page.raw, 'dark', 2);
			expect(asked).toEqual(['dark', 'dark']);
			await page.raw.emulateMedia({ colorScheme: 'light' });
			await expectDrawnIn(page.raw, 'light', 2);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [path, count] of [['screens-and-order', 2], ['screen-flows', 13], ['desktop-screens', 7]] as const) {
		it(`foundations/${path}: changing the theme repaints each screen where it is, without loading it again`, async () => {
			const page = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'light', touch: true });
			try {
				await expectDrawnIn(page.raw, 'light', count);
				// A mark on the window of each screen: a screen loaded again has none
				await page.raw.$$eval('main iframe', (nodes) => nodes.forEach((node) => Object.assign((node as HTMLIFrameElement).contentWindow!, { kept: true })));
				const asked: string[] = [];
				page.raw.on('request', (request) => {
					if (new URL(request.url()).searchParams.has('fixture')) asked.push(request.url());
				});
				await button(page.raw, 'dark').tap();
				await expectDrawnIn(page.raw, 'dark', count);
				expect(await page.raw.$$eval('main iframe', (nodes) => nodes.map((node) => ((node as HTMLIFrameElement).contentWindow as unknown as { kept?: boolean }).kept === true))).toEqual(Array.from({ length: count }, () => true));
				expect(asked).toEqual([]);
				// Repainted, a screen has the colors of one opened in that theme
				const again = await openManual(`foundations/${path}`, { width: 390, height: 844, theme: 'dark', touch: true });
				try {
					await expectDrawnIn(again.raw, 'dark', count);
					await expect.poll(async () => JSON.stringify(await paint(page.raw)) === JSON.stringify(await paint(again.raw)), { timeout: 15000 }).toBe(true);
				} finally {
					await again.close();
				}
			} finally {
				await page.close();
			}
		}, 90000);
	}

	it('adds no step to the history of the browser when its screens change theme, so Back leaves the page', async () => {
		const page = await openManual('foundations/screens-and-order', { width: 1440, height: 900, theme: 'light' });
		try {
			await expectDrawnIn(page.raw, 'light', 2);
			const steps = await page.raw.evaluate(() => history.length);
			for (const theme of ['dark', 'light'] as const) {
				await button(page.raw, theme).click();
				await expectDrawnIn(page.raw, theme, 2);
				await page.raw.waitForLoadState('load');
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
				const writes: boolean[] = [];
				new MutationObserver((records) => records.forEach(() => writes.push(html.hasAttribute('data-t-theme')))).observe(meta, { attributes: true });
				const since = Number(document.timeline.currentTime);
				document.querySelector<HTMLElement>('button[aria-label="Usar tema oscuro"]')!.click();
				let going: { page: boolean; icons: boolean; bars: string } | undefined;
				for (let tries = 0; tries < 300 && !going; tries++) {
					const moving = document.getAnimations().filter((one) => (one.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition') && (one.startTime === null || Number(one.startTime) >= since));
					const named = (pseudo: string) => moving.some((one) => (one.effect as KeyframeEffect).pseudoElement === pseudo);
					if (moving.length && html.hasAttribute('data-t-theme')) going = { page: named('::view-transition-old(root)'), icons: named('::view-transition-old(t-theme-old)') && named('::view-transition-new(t-theme-new)'), bars: meta.content };
					else await new Promise((done) => setTimeout(done, 10));
				}
				while (html.hasAttribute('data-t-theme')) await new Promise((done) => setTimeout(done, 20));
				await new Promise((done) => setTimeout(done, 100));
				return { going, writes, bars: meta.content };
			});
			expect(seen.going).toEqual({ page: true, icons: true, bars: 'rgb(20, 18, 16)' });
			expect(seen.writes).toContain(true);
			expect(seen.writes.at(-1)).toBe(false);
			expect(seen.bars).toBe('rgb(20, 18, 16)');
		} finally {
			await page.close();
		}
	}, 60000);
});
