import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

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
	it.each(['buttons', 'link', 'navigation', 'tab-screen', 'lists', 'desktop', 'footer', 'feedback', 'locked-row'])('follows the rule in the examples of %s', async (name) => {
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
			expect(await of('.t-contents a'), 'the menu').toEqual(['none']);
			expect(await of('a.t-topbar-brand'), 'the brand').toEqual(['none']);
			expect(await of('a.anchor'), 'the link to a section').toEqual(['none']);
		} finally {
			await page.close();
		}
	});

	it('says in the page of Link when a link keeps its menu and how to change it', async () => {
		const page = await openManual('components/link', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('#when-it-is-held');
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

describe('the menu of Telar on a link of the manual that leaves it', () => {
	it('opens on the example of the page of Link held with a finger, with the piece pressed, and Escape closes it', async () => {
		const page = await openManual('components/link', { width: 390, height: 844, touch: true });
		try {
			const row = page.raw.locator('[data-stage] a.t-row[href^="https://"]').first();
			await row.scrollIntoViewIfNeeded();
			const box = (await row.boundingBox())!;
			const finger = await page.finger();
			await finger.down({ x: box.x + 24, y: box.y + box.height / 2 });
			await page.raw.waitForTimeout(700);
			await finger.up();
			const menu = page.raw.locator('.t-holdmenu:not(.is-closed) [role="menu"]');
			await expect.poll(() => menu.count()).toBe(1);
			expect(await menu.locator('[role="menuitem"]').allInnerTexts()).toEqual(expect.arrayContaining(['Abrir', 'Copiar enlace']));
			expect(await row.getAttribute('class')).toContain('is-active');
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => menu.count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('says in the page of Link that what leaves the app opens it', async () => {
		const page = await openManual('components/link', { width: 390, height: 844, touch: true });
		try {
			await page.raw.waitForSelector('#when-it-is-held');
			const text = await page.raw.locator('body').innerText();
			expect(text).toContain('lo que sale de la app abre el menú de Telar al mantenerlo con el dedo');
			expect(text).toContain('Abrir, Copiar enlace y Compartir');
			expect(text).not.toContain('Lo que se tenga que copiar o compartir se ofrece con un botón');
		} finally {
			await page.close();
		}
	});
});
