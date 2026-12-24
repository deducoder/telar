import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, webkit, type Browser } from 'playwright';
import { behaviorThemes, closeHarness, currentEngine, openFixture } from '../../../tests/browser/harness';
import PaginationFixture from '../../../tests/browser/fixtures/PaginationFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const open = (props: Record<string, string> = {}, touch = false) => openFixture('PaginationFixture', { width: 1100, height: 600, touch, theme: behaviorThemes[0], props });

describe('Pagination', () => {
	it('draws each number 44 wide at least and 44 high, the open page in the accent', async () => {
		const page = await open();
		try {
			const numbers = await page.raw.locator('nav a[aria-label]').evaluateAll((all) => all.map((one) => [one.getBoundingClientRect().width, one.getBoundingClientRect().height]));
			expect(numbers).toEqual([1, 3, 4, 5, 12].map(() => [44, 44]));
			const tops = await page.raw.locator('nav a').evaluateAll((all) => new Set(all.map((one) => one.getBoundingClientRect().top)).size);
			expect(tops).toBe(1);
			const accent = await page.raw.evaluate(() => {
				const probe = document.createElement('i');
				probe.style.color = 'var(--accent)';
				document.querySelector('.telar')!.append(probe);
				const { color } = getComputedStyle(probe);
				probe.remove();
				return color;
			});
			expect(await page.style('nav a[aria-current]', ['color', 'fontWeight'])).toEqual({ color: accent, fontWeight: '500' });
			expect((await page.style('nav a[aria-label="Página 3"]', ['color'])).color).not.toBe(accent);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the numbers where they fit and the short form where they do not, at 320 too', async () => {
		const page = await open();
		try {
			const at = (width: number) =>
				page.raw.evaluate((width) => {
					document.getElementById('place')!.style.width = `${width}px`;
					const nav = document.querySelector('nav')!;
					const seen = (one: Element) => one.getClientRects().length > 0;
					const links = [...nav.querySelectorAll('a')].filter(seen);
					const boxes = [...links, ...[...nav.querySelectorAll('span[aria-live]')].filter(seen)].map((one) => one.getBoundingClientRect());
					const count = nav.querySelector('span[aria-live]')!;
					return {
						links: links.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()),
						count: seen(count) ? count.textContent : null,
						steps: [links[0], links.at(-1)!].map((one) => Math.round(one.getBoundingClientRect().width)),
						height: nav.getBoundingClientRect().height,
						inside: boxes.every((box) => box.left >= nav.getBoundingClientRect().left && box.right <= nav.getBoundingClientRect().right + 0.5),
						edges: [boxes[0].left - nav.getBoundingClientRect().left, nav.getBoundingClientRect().right - links.at(-1)!.getBoundingClientRect().right],
						slides: nav.scrollWidth > nav.clientWidth
					};
				}, width);
			for (const width of [900, 600]) expect(await at(width), `${width}`).toMatchObject({ links: ['Anterior', 'Página 1', 'Página 3', 'Página 4', 'Página 5', 'Página 12', 'Siguiente'], count: null, height: 44, inside: true, slides: false });
			// Nothing but the two ends is a link there: the numbers are not heard either
			for (const width of [599, 358, 288]) expect(await at(width), `${width}`).toEqual({ links: ['Anterior', 'Siguiente'], count: 'Página 4 de 12', steps: [44, 44], height: 44, inside: true, edges: [0, 0], slides: false });
		} finally {
			await page.close();
		}
	}, 60000);

	it('is as wide as its place beside another piece in a row', async () => {
		const page = await open();
		try {
			await page.raw.evaluate(() => (document.getElementById('place')!.style.display = 'flex'));
			expect((await page.rect('nav')).width).toBe(720);
		} finally {
			await page.close();
		}
	}, 60000);

	it('names previous and next also where only their arrow is seen', async () => {
		const page = await open({ width: '358', page: '1' });
		try {
			await page.raw.getByRole('link', { name: 'Siguiente', exact: true }).click();
			expect(await page.raw.locator('nav [aria-live]').textContent()).toBe('Página 2 de 12');
			await page.raw.getByRole('link', { name: 'Anterior', exact: true }).click();
			expect(await page.raw.locator('nav [aria-live]').textContent()).toBe('Página 1 de 12');
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the page of a number with JavaScript off', async () => {
		bare ??= await (currentEngine() === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ viewport: { width: 1100, height: 600 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			const at = new URL(route.request().url()).searchParams.get('pagina') ?? '4';
			const { body } = render(PaginationFixture, { props: { page: at } });
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			await page.goto('http://telar.test/clientes');
			await page.getByRole('link', { name: 'Página 5', exact: true }).click();
			await page.waitForURL('http://telar.test/clientes?pagina=5');
			expect(await page.locator('nav a[aria-current="page"]').textContent()).toBe('5');
			await page.getByRole('link', { name: 'Siguiente', exact: true }).click();
			await page.waitForURL('http://telar.test/clientes?pagina=6');
			expect(await page.locator('nav a[aria-current="page"]').textContent()).toBe('6');
		} finally {
			await context.close();
		}
	}, 60000);
});
