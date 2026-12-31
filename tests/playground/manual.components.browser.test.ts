import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, openPiece } from '../browser/harness';
import { boards } from './manual/components';

afterAll(closeHarness);

const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
/** What the page file of a board declares: the title and the sentence of its lead. */
const declared = (path: string) => {
	const source = readFileSync(join(root, `${path}.svelte`), 'utf8');
	return { title: source.match(/title: '([^']*)'/)![1], description: source.match(/description: '([^']*)'/)![1] };
};

describe('a component of the manual: its name and its description', () => {
	it('draws the name and the description in dark on a phone, with no badge of its board, without going wider than the screen', async () => {
		const page = await openManual('components/footer', { width: 390, height: 844, theme: 'dark', touch: true });
		try {
			expect(await page.raw.textContent('h1')).toBe('Footer');
			expect(await page.raw.locator('[data-board]').count()).toBe(0);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			// The first one is the manual itself: the boxes of its examples take its mode
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('a tab that opens the pages of the components one after another', () => {
	// Each address of the manual asks for the files it shows and no more: a tab that goes through many pages, one after the other, runs out of requests when each one asks for hundreds
	it('opens the 21 pages in the order of the canvas, and again in the opposite one, in the same tab, each ready, the first time with its name and its description', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		const failed: string[] = [];
		// A load the page still had running when the tab moves on is cancelled by the move (ERR_ABORTED in Chromium, cancelled in WebKit),
		// as the windows of the detail sheet are: that is the navigation, not a request the page could not make
		page.raw.on('requestfailed', (request) => {
			const why = request.failure()?.errorText ?? '';
			if (!/ERR_ABORTED|cancel/i.test(why)) failed.push(`${request.url()} ${why}`);
		});
		try {
			for (const [i, one] of [...boards, ...[...boards].reverse()].entries()) {
				await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, `doc=${one.path}`));
				await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 30000 });
				// The first time through, each page also shows its name and the description of the board
				if (i < boards.length) {
					const { title, description } = declared(one.path);
					expect(await page.raw.textContent('h1'), one.path).toBe(title);
					expect(await page.raw.textContent('p[data-description]'), one.path).toBe(description);
					expect(await page.raw.locator('p', { hasText: 'se escribe pronto' }).count(), one.path).toBe(0);
				}
			}
			expect(failed).toEqual([]);
		} finally {
			await page.close();
		}
	}, 240000);

	it('asks for fewer than 140 files to draw a page, however many pieces and pages the manual has', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		// Each file once: WebKit asks twice for one that two others import
		const asked = new Set<string>();
		page.raw.on('request', (request) => asked.add(request.url()));
		try {
			// A page with an example to try, which brings its controls and its code with it: about 120 files, however many the manual has
			await page.raw.goto(page.raw.url().replace(/doc=[^&]*/, 'doc=components/badges'));
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached', timeout: 30000 });
			expect(asked.size).toBeGreaterThan(50);
			expect(asked.size).toBeLessThan(140);
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the theme of a component', () => {
	const background = (page: Awaited<ReturnType<typeof openManual>>, selector: string) => page.raw.locator(selector).first().evaluate((node) => getComputedStyle(node).backgroundColor);

	it('draws the states in the theme the person chooses with the button, and again in the other one', async () => {
		const page = await openManual('components/images', { width: 1440, height: 900, theme: 'light' });
		try {
			const light = await background(page, '.telar');
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('light');
			// The mode changes inside the view transition, a moment after the click: each reading waits for it
			await page.raw.getByRole('button', { name: 'Usar tema oscuro' }).click();
			await expect.poll(() => page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
			const surface = (mode: string) => page.raw.evaluate(() => getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--surface').trim());
			const dark = await surface('dark');
			expect(dark).not.toBe('');
			await page.raw.getByRole('button', { name: 'Usar tema claro' }).click();
			await expect.poll(() => surface('light')).not.toBe(dark);
			// The button's color travels with a transition: read it once it is at rest
			await page.raw.waitForFunction(() => document.getAnimations().every((one) => one.effect?.getTiming().iterations === Infinity || one.playState !== 'running'));
			expect(await background(page, '.telar')).toBe(light);
		} finally {
			await page.close();
		}
	}, 90000);

	it('gives the mode of the page to the windows of the Side panel and changes them with the button', async () => {
		const page = await openPiece('SidePanel', { width: 1440, height: 900, theme: 'light' });
		try {
			const frames = page.raw.locator('iframe');
			const total = await frames.count();
			expect(total).toBeGreaterThan(0);
			const modes = async () => frames.evaluateAll((nodes) => nodes.map((node) => new URL((node as HTMLIFrameElement).src).searchParams.get('theme')));
			expect(await modes()).toEqual(Array(total).fill('light'));
			await page.raw.getByRole('button', { name: 'Switch to dark' }).click();
			// The change of mode is a view transition: the windows take the new mode on the next frame
			await expect.poll(modes).toEqual(Array(total).fill('dark'));
			// What the window draws is the fixture of that mode, not only its address
			const inside = page.raw.frameLocator('iframe').first().locator('.telar');
			await inside.waitFor({ state: 'attached', timeout: 20000 });
			expect(await inside.getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 90000);
});
