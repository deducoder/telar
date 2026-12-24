import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
/** Every page of components written from its board: each of its examples is checked. */
const boards = readdirSync(fileURLToPath(new URL('./manual/docs/', import.meta.url)))
	.filter((name) => name.endsWith('.ts') && name !== 'types.ts')
	.map((name) => `components/${name.replace(/\.ts$/, '')}`);
/** What a person can tap in an example. */
const TAPPABLE = 'a[href], button, summary, label, input, select, textarea, [role="button"], [role="tab"], [tabindex]';

describe('a tap on an element of an example of the manual', () => {
	it('leaves the page where it was and its address as it was, on the destinations of the Top bar of Navigation', async () => {
		const page = await openManual('components/navigation', PHONE);
		try {
			const demo = page.raw.locator('[data-demo="header"]');
			const links = demo.locator('.t-header nav a');
			expect(await links.count()).toBe(3);
			for (let i = 0; i < 3; i++) {
				await links.nth(i).scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				expect(before.y).toBeGreaterThan(0);
				await links.nth(i).tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
			// The buttons of the Header are tapped too: they stay where they are
			for (const name of ['Regresar', 'Más']) {
				const button = demo.getByRole('button', { name }).last();
				await button.scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				await button.tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('leaves the example full screen where it was and its address as it was', async () => {
		const page = await openManual('components/footer', PHONE);
		try {
			await page.raw.goto(`${page.raw.url().split('?')[0]}?screen=components/footer/content-footer`);
			await page.raw.waitForSelector('[data-screen]');
			for (const name of ['Abrir mapa', 'Privacidad']) {
				const link = page.raw.locator('[data-screen]').getByRole('link', { name, exact: true });
				await link.scrollIntoViewIfNeeded();
				const before = await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }));
				await link.tap();
				await page.raw.waitForTimeout(300);
				expect(await page.raw.evaluate(() => ({ y: Math.round(scrollY), href: location.href }))).toEqual(before);
			}
			// Its own way back still goes back
			await page.raw.getByRole('link', { name: 'Volver' }).tap();
			await page.raw.waitForSelector('[data-demo="content-footer"]');
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes no page of components anywhere, whatever element of whatever example it is', async () => {
		expect(boards.length).toBeGreaterThan(10);
		const moved: Record<string, string[]> = {};
		for (const path of boards) {
			const page = await openManual(path, PHONE);
			try {
				await page.raw.waitForSelector('[data-stage]');
				const found = await page.raw.evaluate(async (tappable) => {
					const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
					// Where the page is on the screen: an open layer fixes the body there, and `scrollY` reads 0 meanwhile
					const at = () => Math.round(-document.body.getBoundingClientRect().top);
					const found: string[] = [];
					let count = 0;
					for (const stage of document.querySelectorAll<HTMLElement>('[data-stage]')) {
						const demo = stage.closest('[data-demo]')!.getAttribute('data-demo');
						const all = () => [...stage.querySelectorAll<HTMLElement>(tappable)];
						let elements = all();
						for (let i = 0; i < elements.length; i++) {
							count++;
							// Nobody can tap what an earlier tap took out of the page: the example opens again and its element is tapped there
							if (!elements[i].isConnected) {
								stage.closest('[data-demo]')!.querySelector<HTMLElement>('[data-bar] [aria-label="Reiniciar ejemplo"]')!.click();
								await frame();
								elements = all();
							}
							const element = elements[i];
							if (!element) {
								found.push(`${demo}: the element ${i} is not in the example when it opens again`);
								break;
							}
							element.scrollIntoView({ block: 'center' });
							await frame();
							const y = at();
							const href = location.href;
							element.click();
							await frame();
							if (at() !== y || location.href !== href) found.push(`${demo}: ${element.outerHTML.slice(0, 80)} ${y} → ${at()} ${location.href.replace(href, '…')}`);
							if (location.href !== href) history.replaceState(history.state, '', href);
							// A layer the element opened is closed again before the next one
							document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
							await frame();
						}
					}
					return { count, found };
				}, TAPPABLE);
				expect(found.count, path).toBeGreaterThan(0);
				if (found.found.length) moved[path] = found.found;
			} finally {
				await page.close();
			}
		}
		expect(moved).toEqual({});
	}, 300000);
});
