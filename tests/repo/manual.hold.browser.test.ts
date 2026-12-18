import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

/** The links of words of an example that leave the app, and the ones a product chose to keep: only they keep their menu. A piece with a shape never does. */
const SHAPES = '.t-btn, .t-iconbtn, .t-row, .t-card--photo, .t-card a, .t-wrow, .t-dl-row, .t-notice--action, .t-tracker, .t-tabbar > a, .t-sidenav a, .t-header a, .t-topbar-brand, .t-menu > a, .t-palette-item, .t-wallet > a, .t-seg > a';
const LEAVES = `a:is([href^="http:"], [href^="https:"], [href^="//"], [href^="tel:"], [href^="mailto:"]):not(${SHAPES}, [data-hold="none"]), a[data-hold="menu"]`;

const links = (page: Awaited<ReturnType<typeof openManual>>) =>
	page.raw.locator('[data-stage] a[href]').evaluateAll(
		(all, leaves) =>
			all.map((link) => ({
				where: `${link.matches(leaves) ? 'leaves' : 'app'} ${link.className || link.parentElement!.className} ${link.textContent!.trim().slice(0, 24)}`,
				held: getComputedStyle(link).getPropertyValue('--t-hold').trim() === 'none'
			})),
		LEAVES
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
			expect(text).toContain('Nada de la app abre el menú del navegador');
			expect(text).toContain('ninguna pieza con forma lo abre, aunque salga de la app');
			expect(text).toContain('Solo un enlace de texto que sale de la app lo conserva');
			expect(text).not.toContain('Lo que se querría copiar, compartir o abrir aparte lo conserva');
		} finally {
			await page.close();
		}
	});
});
