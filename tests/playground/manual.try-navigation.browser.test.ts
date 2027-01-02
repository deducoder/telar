import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const open = (name: string, width = 1280) => openManual(`components/${name}`, { width, height: 900, touch: width < 720, reducedMotion: true });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
const code = (page: FixturePage, id: string) => box(page, id).locator('pre').first().innerText();

describe('the examples to try of the pieces to move around', () => {
	it('gives Breadcrumbs the levels that are chosen, in the route and in its code', async () => {
		const page = await open('breadcrumbs');
		try {
			const route = box(page, 'try-breadcrumbs').locator('[data-stage] .t-crumbs li');
			await route.first().waitFor();
			expect(await route.count()).toBe(3);
			await pick(page, 'try-breadcrumbs', 'Niveles', 'Seis');
			await expect.poll(() => route.count()).toBe(4);
			await expect.poll(() => code(page, 'try-breadcrumbs')).toContain("label: 'Jalisco'");
			expect(await code(page, 'try-breadcrumbs')).toContain('<Breadcrumbs');
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives Pagination how many pages there are and which one is open, on the piece and in its code', async () => {
		const page = await open('pagination');
		try {
			const stage = box(page, 'try-pagination').locator('[data-stage]');
			const open = () => stage.locator('a[aria-current="page"]').textContent();
			await stage.locator('nav').waitFor();
			await pick(page, 'try-pagination', 'Cuántas', 'Cinco');
			await expect.poll(() => stage.locator('a[aria-label^="Página "]').count()).toBe(5);
			await pick(page, 'try-pagination', 'Abierta', 'La última');
			await expect.poll(open).toBe('5');
			await expect.poll(() => code(page, 'try-pagination')).toContain('pages={5}');
			expect(await code(page, 'try-pagination')).toContain('let page = $state<number>(5);');
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives Tabs how many there are and which one is open, on the piece and in its code', async () => {
		const page = await open('tabs');
		try {
			const tabs = box(page, 'try-tabs').locator('[data-stage] [role="tab"]');
			await tabs.first().waitFor();
			await pick(page, 'try-tabs', 'Cuántas', 'Seis');
			await expect.poll(() => tabs.count()).toBe(6);
			await pick(page, 'try-tabs', 'Abierta', 'La segunda');
			await expect.poll(() => tabs.nth(1).getAttribute('aria-selected')).toBe('true');
			await expect.poll(() => code(page, 'try-tabs')).toContain('let current = $state<number>(1);');
			expect(await code(page, 'try-tabs')).toContain("'Historial'");
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives Steps how they are drawn and where the process is, on the piece and in its code', async () => {
		const page = await open('steps');
		try {
			const stage = box(page, 'try-steps').locator('[data-stage]');
			await stage.locator('.t-step').first().waitFor();
			await pick(page, 'try-steps', 'Paso actual', 'Con error');
			await expect.poll(() => stage.locator('.t-step--danger').count()).toBe(1);
			await pick(page, 'try-steps', 'Forma', 'Compacta');
			await stage.locator('.t-steps-box').waitFor();
			await expect.poll(() => code(page, 'try-steps')).toContain('layout="compact"');
			expect(await code(page, 'try-steps')).toContain("status: 'failed'");
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws On this page in the form that is chosen and Contents with its open page, and their code says it', async () => {
		const page = await open('on-this-page');
		try {
			const stage = box(page, 'try-on-this-page').locator('[data-stage]');
			await expect.poll(() => stage.locator('.t-tocbar small').textContent()).toBe('1 de 5');
			await pick(page, 'try-on-this-page', 'Posición', 'Con diagonal');
			await expect.poll(() => stage.locator('.t-tocbar small').textContent()).toBe('1/5');
			await expect.poll(() => code(page, 'try-on-this-page')).toContain('progress');
			await pick(page, 'try-on-this-page', 'Forma', 'Riel');
			await expect.poll(() => stage.locator('.t-toc a').count()).toBe(5);
			await pick(page, 'try-on-this-page', 'Forma', 'Pastillas');
			await expect.poll(() => stage.locator('a.t-pill').count()).toBe(5);
			const contents = box(page, 'try-contents').locator('[data-stage] [aria-current="page"]');
			await contents.waitFor();
			await pick(page, 'try-contents', 'Abierta', 'Inicio');
			await expect.poll(() => contents.textContent()).toContain('Inicio');
			await expect.poll(() => code(page, 'try-contents')).toContain('current="#ensayo-inicio"');
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives TabBar, LinkSelector and SummaryBar what is chosen, on the piece and in its code', async () => {
		const page = await open('navigation');
		try {
			const places = box(page, 'try-tab-bar').locator('[data-stage] .t-tabbar > a');
			await places.first().waitFor();
			await pick(page, 'try-tab-bar', 'Lugares', 'Cinco');
			await expect.poll(() => places.count()).toBe(5);
			await places.nth(1).click();
			await expect.poll(() => places.nth(1).getAttribute('aria-current')).toBe('page');
			await expect.poll(() => code(page, 'try-tab-bar')).toContain("label: 'Inicio'");
			// The place a person was in may not be among fewer ones: the bar is born again in one it has
			await places.nth(4).click();
			await expect.poll(() => places.nth(4).getAttribute('aria-current')).toBe('page');
			await pick(page, 'try-tab-bar', 'Lugares', 'Tres');
			await expect.poll(() => places.count()).toBe(3);
			await expect.poll(() => box(page, 'try-tab-bar').locator('[data-stage] .t-tabbar > a[aria-current="page"]').count()).toBe(1);
			const links = box(page, 'try-link-selector').locator('[data-stage] a');
			await pick(page, 'try-link-selector', 'Marcado', 'El segundo');
			await expect.poll(() => links.nth(1).getAttribute('aria-current')).toBe('page');
			await links.nth(2).click();
			await expect.poll(() => links.nth(2).getAttribute('aria-current')).toBe('page');
			const summary = box(page, 'try-summary-bar');
			await summary.getByRole('switch', { name: 'Apagada' }).click();
			await expect.poll(() => summary.locator('[data-stage] .t-sumbar button').isDisabled()).toBe(true);
			await expect.poll(() => code(page, 'try-summary-bar')).toContain('disabledReason=');
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives TabScreen what is chosen, on the screen and in its code', async () => {
		const page = await open('tab-screen');
		try {
			const screen = box(page, 'try-tab-screen').locator('[data-stage] .t-screen');
			await screen.waitFor();
			const places = screen.locator('.t-tabbar > a');
			await places.nth(3).click();
			await expect.poll(() => places.nth(3).getAttribute('aria-current')).toBe('page');
			await pick(page, 'try-tab-screen', 'Pestañas', 'Tres');
			await expect.poll(() => screen.locator('.t-tabbar > a[aria-current="page"]').count()).toBe(1);
			await pick(page, 'try-tab-screen', 'Pestañas', 'Sin pestañas');
			await expect.poll(() => screen.locator('.t-tabbar-wrap').count()).toBe(0);
			await box(page, 'try-tab-screen').getByRole('switch', { name: 'Con algo elegido' }).click();
			await expect.poll(() => screen.locator('.t-sumbar-wrap').count()).toBe(1);
			await expect.poll(() => code(page, 'try-tab-screen')).toContain('<SummaryBar');
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives SideNav, Toolbar and WeekView what is chosen', async () => {
		const page = await open('desktop');
		try {
			const nav = box(page, 'try-side-nav').locator('[data-stage] .t-sidenav');
			await nav.waitFor();
			await pick(page, 'try-side-nav', 'Menú', 'Recogido');
			await expect.poll(() => nav.getAttribute('class')).toContain('is-collapsed');
			await expect.poll(() => code(page, 'try-side-nav')).toContain('collapsed');
			const filters = box(page, 'try-toolbar').locator('[data-stage] .t-toolbar-filters');
			await expect.poll(() => filters.locator('select').count()).toBe(3);
			await expect.poll(() => code(page, 'try-toolbar')).toContain('Todas las secciones');
			await pick(page, 'try-toolbar', 'Elegido', 'Una sección');
			await filters.getByRole('button', { name: 'Quitar filtros' }).click();
			await expect.poll(() => filters.locator('.t-btn').count()).toBe(0);
			await pick(page, 'try-toolbar', 'Cuántos filtros', 'Sin filtros');
			await expect.poll(() => filters.count()).toBe(0);
			await box(page, 'try-toolbar').getByRole('switch', { name: 'Con píldoras' }).click();
			await expect.poll(() => box(page, 'try-toolbar').locator('[data-stage] .t-pill').count()).toBe(3);
			await expect.poll(() => code(page, 'try-toolbar')).toContain('t-pill');
			await pick(page, 'try-week-view', 'Citas', 'Ninguna');
			await expect.poll(() => box(page, 'try-week-view').locator('[data-stage] .t-week-ev').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('filters the Table of its example from the Toolbar, and shows every row again when the filters go', async () => {
		const page = await open('desktop');
		try {
			const example = box(page, 'toolbar-and-table');
			const rows = example.locator('.t-table tbody tr');
			await expect.poll(() => rows.count()).toBe(4);
			await example.getByRole('combobox', { name: 'Sección' }).selectOption({ label: 'Sección uno' });
			await expect.poll(() => rows.count()).toBe(2);
			await example.getByRole('combobox', { name: 'Estado' }).selectOption({ label: 'En pausa' });
			await expect.poll(() => example.locator('.t-empty').count()).toBe(1);
			// The Toolbar has one too: this is the one the table offers in the place of its rows
			await example.locator('.t-empty').getByRole('button', { name: 'Quitar filtros' }).click();
			await expect.poll(() => rows.count()).toBe(4);
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the footer that is chosen, with what it carries, and writes its classes', async () => {
		const page = await open('footer');
		try {
			const stage = box(page, 'try-footer').locator('[data-stage]');
			await stage.locator('.t-foot').waitFor();
			await pick(page, 'try-footer', 'Pie', 'De contenido sin datos');
			await expect.poll(() => stage.locator('.cols').count()).toBe(0);
			await pick(page, 'try-footer', 'Pie', 'Mini');
			await expect.poll(() => stage.locator('.t-minifoot').count()).toBe(1);
			await expect.poll(() => code(page, 'try-footer')).toContain('t-minifoot');
		} finally {
			await page.close();
		}
	}, 60000);
});
