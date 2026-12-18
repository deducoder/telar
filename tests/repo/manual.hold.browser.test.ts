import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

/** Only a link a product chose to keep keeps its menu: no other link of an example does, of the app or one that leaves it. */
const KEPT = 'a[data-hold="menu"]';

const links = (page: Awaited<ReturnType<typeof openManual>>) =>
	page.raw.locator('[data-stage] a[href]').evaluateAll(
		(all, kept) =>
			all.map((link) => ({
				where: `${link.matches(kept) ? 'kept' : 'app'} ${link.className || link.parentElement!.className} ${link.textContent!.trim().slice(0, 24)}`,
				held: getComputedStyle(link).getPropertyValue('--t-hold').trim() === 'none'
			})),
		KEPT
	);

describe('holding the links of the manual', () => {
	it.each(['buttons', 'navigation', 'lists', 'desktop', 'footer', 'tracker', 'feedback', 'locked-row'])('follows the rule in the examples of %s', async (name) => {
		const page = await openManual(`components/${name}`, { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('[data-stage] a[href]');
			const found = await links(page);
			expect(found.length).toBeGreaterThan(0);
			expect(found.filter((link) => link.held !== link.where.startsWith('app '))).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('follows it in the pages of the manual itself', async () => {
		const page = await openManual('components/buttons', { width: 1280, height: 844 });
		try {
			const of = (selector: string) => page.raw.locator(selector).evaluateAll((links) => [...new Set(links.map((link) => getComputedStyle(link).getPropertyValue('--t-hold').trim() || 'menu'))]);
			expect(await of('.t-sidenav a'), 'the menu').toEqual(['none']);
			expect(await of('a.t-topbar-brand'), 'the brand').toEqual(['none']);
			expect(await of('a.anchor'), 'the link to a section').toEqual(['none']);
		} finally {
			await page.close();
		}
	});

	it('says in the page of buttons when a link keeps its menu and how to change it', async () => {
		const page = await openManual('components/buttons', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('#link');
			const text = await page.raw.locator('body').innerText();
			expect(text).toContain('Al mantenerlo presionado');
			expect(text).toContain('data-hold="menu"');
			expect(text).toContain('data-hold="none"');
			expect(text).toContain('Si no lleva a otra dirección, es un botón');
			expect(text).toContain('Ningún enlace abre el menú del navegador');
			expect(text).toContain('tampoco una pieza con forma o un enlace de texto que sale de la app');
			expect(text).not.toContain('Solo un enlace de texto que sale de la app lo conserva');
			expect(text).not.toContain('Lo que se querría copiar, compartir o abrir aparte lo conserva');
		} finally {
			await page.close();
		}
	});
});
