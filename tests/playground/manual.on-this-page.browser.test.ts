import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of OnThisPage in the manual', () => {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		it(`says how to use the bar with progress and its rules, and has an example that works right there, on ${name}`, async () => {
			const page = await openManual('components/on-this-page', { ...size, reducedMotion: true });
			try {
				expect(await page.raw.textContent('h1')).toBe('On this page');
				const text = (await page.raw.textContent('main'))!;
				for (const said of ['progress', 'position', 'breadcrumbs', 'Rules']) expect(text, said).toContain(said);
				// `where` is a prop of the README, so it is looked for out of the tables of props
				const told = await page.raw.locator('main').evaluate((main) => {
					const copy = main.cloneNode(true) as HTMLElement;
					copy.querySelectorAll('[data-api]').forEach((one) => one.remove());
					return copy.textContent!;
				});
				for (const gone of ['rail', 'previousLabel', 'nextLabel']) expect(text, gone).not.toContain(gone);
				expect(told).not.toContain('where');
				// What a cell of a table says is text: no tag of it is read as words
				expect(await page.raw.$$eval('main td', (cells) => cells.filter((cell) => !cell.closest('[data-demo]') && /<\/?\w+>/.test(cell.textContent!)).map((cell) => cell.textContent))).toEqual([]);
				const demo = page.raw.locator('[data-demo="bar"]');
				await demo.scrollIntoViewIfNeeded();
				const says = (position: string) => page.raw.waitForFunction((expected) => document.querySelector('[data-demo="bar"] .t-tocbar small')?.textContent === expected, position);
				await says('1 de 5');
				const stood = await page.raw.evaluate(() => window.scrollY);
				// The bar only says where the box is: a tap opens nothing, and the box going down moves it
				await demo.locator('.t-tocbar-name').click();
				expect(await page.raw.locator('.t-sheet').count()).toBe(0);
				await demo.locator('#ejemplo-reglas').evaluate((heading) => heading.closest('.text')!.scrollTo({ top: (heading as HTMLElement).offsetTop - (heading.closest('.text') as HTMLElement).offsetTop, behavior: 'instant' }));
				await says('4 de 5');
				// The example moves inside its own box: the page of the manual stays
				expect(await page.raw.evaluate(() => window.scrollY)).toBe(stood);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});
