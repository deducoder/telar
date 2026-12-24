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
