import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { behaviorThemes, closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';
import AppShellFixture from '../../../tests/browser/fixtures/AppShellFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const theme = behaviorThemes[0];

/** Which frame is drawn: the side navigation, the tab bar and the side panel, each with its box, or null when it takes no room. */
const drawn = (page: Pick<FixturePage, 'evaluate'>) =>
	page.evaluate(() => {
		const box = (selector: string) => {
			const found = document.querySelector(selector);
			if (!found) return null;
			const { left, top, width, height } = found.getBoundingClientRect();
			return width === 0 && height === 0 ? null : [left, top, width, height].map(Math.round);
		};
		return { nav: box('.t-sidenav'), bar: box('.t-tabbar-wrap'), panel: box('.t-sidepanel') };
	});

describe('AppShell before JavaScript', () => {
	for (const [width, height, frame] of [
		[1280, 800, 'desktop'],
		[1024, 768, 'desktop'],
		[1023, 768, 'phone'],
		[390, 844, 'phone']
	] as const) {
		it(`draws the ${frame} frame from the page the server sends at ${width}, with JavaScript off`, async () => {
			const engine = currentEngine();
			bare ??= await (engine === 'webkit' ? webkit : chromium).launch();
			const context = await bare.newContext({ viewport: { width, height }, javaScriptEnabled: false });
			const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
			const { body } = render(AppShellFixture, { props: { panel: '1' } });
			const page = await context.newPage();
			await page.route('http://telar.test/**', (route) =>
				route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0">${body}</body></html>` })
			);
			try {
				await page.goto('http://telar.test/');
				const seen = await drawn({ evaluate: (fn) => page.evaluate(fn) });
				if (frame === 'desktop') {
					expect(seen.nav?.slice(0, 2)).toEqual([16, 16]);
					expect(seen.panel).not.toBeNull();
					expect(seen.bar).toBeNull();
				} else {
					expect(seen.nav).toBeNull();
					expect(seen.panel).toBeNull();
					expect(seen.bar).not.toBeNull();
				}
			} finally {
				await context.close();
			}
		});
	}
});

describe('AppShell', () => {
	it('changes its frame when the width crosses 1024, with no reload, and keeps what was typed in its content, which is there once', async () => {
		const page = await openFixture('AppShellFixture', { theme, width: 1280, height: 800 });
		try {
			await page.raw.fill('#search', 'mole');
			await page.raw.evaluate(() => ((window as unknown as { kept: boolean }).kept = true));
			expect((await drawn(page)).bar).toBeNull();
			await page.raw.setViewportSize({ width: 390, height: 844 });
			let seen = await drawn(page);
			expect(seen.nav).toBeNull();
			expect(seen.bar).not.toBeNull();
			await page.raw.setViewportSize({ width: 1280, height: 800 });
			seen = await drawn(page);
			expect(seen.nav).not.toBeNull();
			expect(seen.bar).toBeNull();
			expect(await page.raw.evaluate(() => (window as unknown as { kept?: boolean }).kept)).toBe(true);
			expect(await page.raw.inputValue('#search')).toBe('mole');
			expect(await page.raw.locator('#search').count()).toBe(1);
			expect(await page.raw.locator('h1').count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	/** The boxes of the phone frame: what TabScreen draws must be what AppShell draws under 1024. */
	const phoneFrame = async (fixture: string, props: Record<string, string>) => {
		const page = await openFixture(fixture, { theme, width: 390, height: 844, touch: true, props });
		try {
			return await page.evaluate(() => {
				const box = (selector: string) => {
					const { top, left, width, height } = document.querySelector(selector)!.getBoundingClientRect();
					return [top, left, width, height].map(Math.round);
				};
				const style = getComputedStyle(document.querySelector('.t-screen-body')!);
				return { screen: box('.t-screen'), head: box('.t-screen-body > header'), title: box('h1'), bar: box('.t-tabbar-wrap'), arrow: document.querySelector('header a.t-iconbtn') ? box('header a.t-iconbtn') : null, padding: style.padding, gap: style.gap };
			});
		} finally {
			await page.close();
		}
	};

	for (const back of ['', 'yes']) {
		it(`draws under 1024 the frame of TabScreen${back ? ', with the back arrow over the title' : ''}`, async () => {
			expect(await phoneFrame('AppShellFixture', { back, action: 'icon' })).toEqual(await phoneFrame('TabScreenFixture', { component: 'yes', back }));
		});
	}

	/** The boxes of the desktop frame: what DesktopShell draws must be what AppShell draws from 1024. */
	const deskFrame = async (fixture: string, props: Record<string, string>, main: string, head: string) => {
		const page = await openFixture(fixture, { theme, width: 1440, height: 900, props });
		try {
			return await page.raw.evaluate(
				([main, head]) => {
					const box = (selector: string) => {
						const found = document.querySelector(selector);
						if (!found) return null;
						const { top, left, width, height } = found.getBoundingClientRect();
						return [top, left, width, height].map(Math.round);
					};
					const title = getComputedStyle(document.querySelector(`${head} h1`)!);
					return {
						nav: box('.t-sidenav'),
						main: box(main),
						head: box(head),
						title: [box(`${head} h1`)![0], box(`${head} h1`)![1], title.fontSize, title.lineHeight],
						action: box(`${head} .t-btn`),
						arrow: box(`${head} .t-appbar-from`),
						panel: box('.t-sidepanel'),
						scroll: document.documentElement.scrollWidth
					};
				},
				[main, head]
			);
		} finally {
			await page.close();
		}
	};

	for (const props of [{}, { back: '1' }, { panel: '1' }] as Record<string, string>[]) {
		it(`draws from 1024 the frame of DesktopShell${props.back ? ', with the way back over the title' : props.panel ? ', with its side panel' : ''}`, async () => {
			const app = await deskFrame('AppShellFixture', props, '.t-app > .t-screen-body', '.t-app .t-screen-body > header');
			const shell = await deskFrame('DesktopShellFixture', props, '.t-desk-main', '.t-desk-main > header');
			// Each fixture has its own links and its own button text: the frame is where the navigation and the main block start, and where the action ends
			const frame = (seen: typeof app) => ({ ...seen, nav: seen.nav!.slice(0, 3), main: seen.main!.slice(0, 3), action: [seen.action![0], seen.action![1] + seen.action![2], seen.action![3]] });
			expect(frame(app)).toEqual(frame(shell));
		});
	}

	it('writes a line under the title, and keeps its buttons in view as the page of a phone scrolls when it is asked', async () => {
		const page = await openFixture('AppShellFixture', { theme, width: 390, height: 844, touch: true, props: { back: 'yes', lines: '30', subtitle: 'Los de hoy', sticky: 'yes', action: 'icon' } });
		try {
			expect((await page.rect('.t-appbar p')).top - (await page.rect('h1')).bottom).toBe(4);
			const before = await page.rect('.t-appbar-back a');
			await page.evaluate(() => window.scrollTo(0, 400));
			await page.settled();
			expect(await page.rect('.t-appbar-back a')).toEqual(before);
			expect(await page.style('.t-appbar-name', ['visibility'])).toEqual({ visibility: 'visible' });
		} finally {
			await page.close();
		}
	});

	it('scrolls its main block from 1024 under the line of its head when it is asked, with the state and the actions as a list', async () => {
		const page = await openFixture('AppShellFixture', { theme, width: 1280, height: 800, reducedMotion: true, props: { back: 'yes', lines: '40', sticky: 'yes', action: 'list', status: 'Nuevo' } });
		try {
			const places = async () => [await page.rect('.t-sidenav'), await page.rect('.t-appbar-acts'), await page.rect('.t-appbar-from')];
			const before = await places();
			expect(await page.style('.t-app > .t-screen-body', ['overflowY'])).toEqual({ overflowY: 'auto' });
			expect(await page.raw.locator('.t-appbar-acts > .t-btn').allInnerTexts()).toEqual(['Buscar', 'Crear']);
			await page.evaluate(() => document.querySelector('.t-app > .t-screen-body')!.scrollTo(0, 600));
			await page.settled();
			expect(await places()).toEqual(before);
			expect(await page.raw.locator('.t-appbar-name').innerText()).toBe('Elementos');
			expect(await page.raw.locator('.t-appbar-now .t-badge > .t-ico').isVisible()).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('keeps the summary bar off the place of the tab bar from 1024, 24 above the bottom', async () => {
		const page = await openFixture('AppShellFixture', { theme, width: 1280, height: 800, props: { summary: 'yes' } });
		try {
			const bar = await page.rect('.t-sumbar-wrap');
			expect(Math.round(800 - bar.bottom)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it('brings its last row over the summary bar from 1024 when its main block is what scrolls', async () => {
		const page = await openFixture('AppShellFixture', { theme, width: 1280, height: 800, props: { lines: '40', sticky: 'yes', summary: 'yes' } });
		try {
			await page.evaluate(() => document.querySelector('.t-app > .t-screen-body')!.scrollTo(0, 99999));
			await page.settled();
			const [row, bar] = [await page.rect('#list > :last-child'), await page.rect('.t-sumbar')];
			expect(bar.top - row.bottom).toBe(24);
		} finally {
			await page.close();
		}
	});

	for (const back of ['yes', ''])
		it(`puts in the menu the actions that do not fit in a narrow main block, ${back ? 'with' : 'without'} a way back, and writes them again when they do`, async () => {
			const page = await openFixture('AppShellFixture', { theme, width: 1024, height: 768, props: { panel: 'yes', action: 'long', back } });
			const more = page.raw.locator('.t-appbar-more').getByRole('button', { name: 'Más opciones' });
			const written = () => page.raw.locator('.t-appbar-acts > .t-btn:visible').allInnerTexts();
			try {
				await page.settled();
				const [main, end, title] = [await page.rect('.t-app > .t-screen-body'), await page.rect('.t-appbar-more'), await page.rect('.t-appbar h1')];
				expect(end.right).toBeLessThanOrEqual(main.right);
				expect(title.height).toBe(32);
				if (back) expect((await page.rect('.t-appbar-from')).right).toBeLessThan((await page.rect('.t-appbar-acts')).left);
				const seen = await written();
				expect(seen).toEqual(['Marcar entregado'].slice(0, seen.length));
				await more.click();
				await page.settled();
				expect([...seen, ...(await page.raw.getByRole('menuitem').allInnerTexts())]).toEqual(['Marcar entregado', 'Compartir', 'Duplicar']);
				await page.raw.keyboard.press('Escape');
				await page.raw.setViewportSize({ width: 1440, height: 900 });
				await expect.poll(written).toEqual(['Compartir', 'Marcar entregado']);
			} finally {
				await page.close();
			}
		});
});
