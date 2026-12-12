import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

/** The links of an example that are controls of the app; every other one an example draws keeps its menu. */
const CONTROLS = '.t-tabbar a, .t-actionbar > a, .t-seg a, .t-sidenav a, .t-header a, a.t-dl-row, a.t-row--locked, a.t-tracker, a.t-notice--action';

const links = (page: Awaited<ReturnType<typeof openManual>>) =>
	page.raw.locator('[data-stage] a[href]').evaluateAll(
		(all, controls) =>
			all.map((link) => ({
				where: `${link.matches(controls) ? 'control' : 'content'} ${link.className || link.parentElement!.className} ${link.textContent!.trim().slice(0, 24)}`,
				held: getComputedStyle(link).getPropertyValue('--t-hold').trim() === 'none'
			})),
		CONTROLS
	);

describe('holding the links of the manual', () => {
	it.each(['buttons', 'navigation', 'lists', 'desktop', 'footer', 'tracker', 'feedback', 'locked-row'])('follows the rule in the examples of %s', async (name) => {
		const page = await openManual(`components/${name}`, { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('[data-stage] a[href]');
			const found = await links(page);
			expect(found.length).toBeGreaterThan(0);
			expect(found.filter((link) => link.held !== link.where.startsWith('control '))).toEqual([]);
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
			expect(await of('a.anchor'), 'the link to a section').toEqual(['menu']);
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
		} finally {
			await page.close();
		}
	});
});
