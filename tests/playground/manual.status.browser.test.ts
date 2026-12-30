import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { STATUS_SYMBOLS, type Status } from '../../components/shared/status';
import { baseSet } from './manual/icons/icons';
import { states } from './manual/color/states';
import { docs as badges } from './manual/docs/badges';
import { docs as feedback } from './manual/docs/feedback';
import { docs as lists } from './manual/docs/lists';

afterAll(closeHarness);

const NAMES: Record<Status, string> = {
	done: 'Hecho',
	running: 'En curso',
	waiting: 'En espera',
	scheduled: 'Programado',
	paused: 'En pausa',
	failed: 'Falló',
	attention: 'Requiere atención',
	disabled: 'Desactivado'
};
const ORDER = Object.keys(NAMES) as Status[];
const source = (path: string) => readFileSync(fileURLToPath(new URL(`./manual/${path}`, import.meta.url)), 'utf8');

describe('the manual shows every status with its symbol (TELAR-322)', () => {
	it('Badge draws each of the eight, with text and compact, with its tone and what it stands for', async () => {
		const page = await openManual('components/badges', { width: 1440, height: 900 });
		try {
			const rows = await page.raw.$$eval('[data-demo="badge-statuses"] [data-status]', (items) =>
				items.map((item) => {
					const text = item.querySelector('.t-badge:not(.t-badge--compact)')!;
					const compact = item.querySelector('.t-badge--compact')!;
					return {
						status: (item as HTMLElement).dataset.status,
						text: text.textContent?.trim(),
						textClass: text.className,
						textPath: text.querySelector('svg > *')!.outerHTML,
						compactClass: compact.className,
						role: compact.getAttribute('role'),
						name: compact.getAttribute('aria-label'),
						compactPath: compact.querySelector('svg > *')!.outerHTML,
						said: (item.querySelector('[data-meaning]') as HTMLElement | null)?.textContent?.trim() ?? ''
					};
				})
			);
			expect(rows.map((row) => row.status)).toEqual(ORDER);
			for (const row of rows) {
				const status = row.status as Status;
				expect(row.text, status).toBe(NAMES[status]);
				expect(row.textClass, status).toContain(`t-badge--${STATUS_SYMBOLS[status].tone}`);
				expect(row.compactClass, status).toContain(`t-badge--${STATUS_SYMBOLS[status].tone}`);
				expect(row.role, status).toBe('img');
				expect(row.name, status).toBe(NAMES[status]);
				expect(row.compactPath, status).toBe(row.textPath);
				expect(row.said.length, status).toBeGreaterThan(10);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('Badge says the principle of row or card, one form per list, the fill only for what is alone, and the hover of the symbol', () => {
		const rules = (badges.rules ?? []).join('\n');
		expect(rules).toContain('El principio es fila o tarjeta');
		expect(rules).toContain('Una forma por lista');
		expect(rules).toContain('El badge con relleno es solo para lo suelto');
		expect(rules).toMatch(/al final.*antes del chevron o del menú/);
		expect(rules).toMatch(/línea de detalle de su cabecera/);
		expect(rules).toMatch(/Con cursor, el nombre aparece al pasar sobre el símbolo/);
		expect((feedback.rules ?? []).join('\n')).toContain('Notice y toast');
	});

	it('Badge shows the three places with one example each and says when each is used', async () => {
		const ids = ['badge-in-a-list', 'badge-in-a-detail', 'badge-in-a-card'];
		const sections = ids.map((id) => badges.sections.find((one) => one.id === id));
		for (const [at, section] of sections.entries()) {
			expect(section, ids[at]).toBeDefined();
			expect(section!.blocks.some((block) => block.type === 'demo' && block.id === ids[at]), `${ids[at]} has its demo`).toBe(true);
		}
		const said = (id: string) => sections[ids.indexOf(id)]!.blocks.map((block) => (block.type === 'text' ? block.text : '')).join(' ');
		expect(said('badge-in-a-list')).toContain('lista de filas que abren su detalle');
		expect(said('badge-in-a-detail')).toContain('bajo el título');
		expect(said('badge-in-a-card')).toContain('línea de detalle de su cabecera');
		const page = await openManual('components/badges', { width: 1440, height: 900 });
		try {
			const count = (demo: string, selector: string) => page.raw.locator(`[data-demo="${demo}"] ${selector}`).count();
			expect(await count('badge-in-a-list', '.t-dl-row > .t-badge--compact[role="img"][aria-label]'), 'the list: symbols alone').toBe(3);
			expect(await count('badge-in-a-list', '.t-badge:not(.t-badge--compact)'), 'the list has no text one').toBe(0);
			expect(await count('badge-in-a-detail', '.t-sidepanel-head h2 + .t-badge--plain'), 'the detail: symbol with its name, plain').toBe(1);
			expect(await count('badge-in-a-card', '.t-card-head > div > span > .t-badge--plain'), 'the card: in its line of detail').toBe(2);
			expect(await count('badge-in-a-card', '.t-card-head > .t-badge'), 'not at the end of the head').toBe(0);
			expect(await page.raw.locator('[data-demo="badge-in-a-detail"] .t-badge--plain').first().evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	}, 60000);

	it('Notice draws success, warning and danger with the symbol of the badge of that state', async () => {
		const page = await openManual('components/feedback', { width: 1440, height: 900 });
		try {
			const tried = page.raw.locator('[data-demo="try-notice"]');
			for (const [tone, status, option] of [['success', 'done', 'Listo'], ['warning', 'attention', 'Atención'], ['danger', 'failed', 'Error']] as const) {
				await tried.getByLabel('Tono', { exact: true }).selectOption({ label: option });
				const notice = tried.locator(`[data-stage] .t-notice--${tone}`);
				await expect.poll(() => notice.locator('path').first().getAttribute('d'), { message: tone }).toBe(STATUS_SYMBOLS[status].shapes[0].d);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	it('Notice shows the notice that does something in the page, and how it waits while it does it', async () => {
		expect(feedback.rules).toContainEqual(expect.stringContaining('Un notice con acción que hace algo ahí mismo, como pedir un permiso, es un botón'));
		const page = await openManual('components/feedback', { width: 1440, height: 900 });
		try {
			const button = page.raw.locator('[data-demo="notice"] button.t-notice--action');
			expect(await button.count()).toBe(1);
			expect(await page.raw.locator('[data-demo="notice"] a.t-notice--action').count()).toBe(1);
			await button.click();
			await expect.poll(() => button.evaluate((one) => ({ disabled: one.getAttribute('aria-disabled'), busy: one.getAttribute('aria-busy') }))).toEqual({ disabled: 'true', busy: 'true' });
		} finally {
			await page.close();
		}
	}, 60000);

	it('Lists gives the principle and examples of one element and of several', async () => {
		const section = lists.sections.find((one) => one.id === 'row-or-card');
		expect(section?.blocks.map((block) => (block.type === 'text' ? block.text : '')).join(' ')).toContain('lo que se abre en otro lugar es una fila dentro de un grupo; lo que se trabaja ahí mismo es su propia tarjeta');
		const page = await openManual('components/lists', { width: 1440, height: 900 });
		try {
			const count = (demo: string, selector: string) => page.raw.locator(`[data-demo="${demo}"] ${selector}`).count();
			expect(await count('row-or-card-one', '.t-group .t-dl-row'), 'one element that opens elsewhere: a group of one row').toBe(1);
			expect(await count('row-or-card-one', '.t-card'), 'one element worked in place: its own card').toBe(1);
			expect(await count('row-or-card-many', '.t-group .t-dl-row')).toBeGreaterThan(1);
			expect(await count('row-or-card-many', '.t-card')).toBeGreaterThan(1);
			expect(await count('row-or-card-many', '.t-group .t-card'), 'a card is never inside a group').toBe(0);
			expect(await count('row-or-card-many', '.t-group .t-dl-row > .t-badge--compact'), 'a list: the symbol alone in every row').toBeGreaterThan(1);
			expect(await count('row-or-card-many', '.t-card-head .t-badge--plain'), 'a card: symbol and name in its line of detail').toBeGreaterThan(1);
			expect(await count('row-or-card-many', '.t-badge:not(.t-badge--compact, .t-badge--plain)'), 'no badge with a fill').toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('Statuses shows each status with its symbol, its name and its tone, in the color of that tone, and tells the five tones', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await openManual('foundations/statuses', { width: 390, height: 844, theme });
			try {
				const read = (selector: string) =>
					page.raw.$$eval(selector, (items) =>
						items.map((item) => {
							const { status, tone } = (item as HTMLElement).dataset;
							const probe = document.createElement('i');
							probe.style.color = tone === 'muted' ? 'var(--text-muted)' : `var(--${tone})`;
							item.append(probe);
							const color = getComputedStyle(probe).color;
							probe.remove();
							return { status, tone, name: item.querySelector('b')!.textContent!.trim(), said: item.querySelector('.note')!.textContent!.trim(), painted: getComputedStyle(item.querySelector('svg')!).color === color };
						})
					);
				const section = 'section[data-section="status-symbols"]';
				const rows = await read(`${section} li[data-status]`);
				expect(rows.map(({ status, tone, name, painted }) => ({ status, tone, name, painted }))).toEqual(ORDER.map((status) => ({ status, tone: STATUS_SYMBOLS[status].tone, name: NAMES[status], painted: true })));
				for (const row of rows) expect(row.said, row.status).toContain(`tono ${row.tone}`);
				const tones = await read('section[data-section="tones"] li[data-tone]');
				expect(tones.map((one) => [one.tone, one.name, one.painted])).toEqual(['success', 'info', 'warning', 'danger', 'muted'].map((tone) => [tone, tone, true]));
				const said = (await page.raw.textContent('section[data-section="rules"]'))!;
				expect(said).toMatch(/Si la pieza habla de algo que avanza o cambia, recibe status y el tono sale solo/);
				expect(said).toMatch(/Si solo da un mensaje, recibe tone/);
				expect(said).toMatch(/El círculo con «!» siempre es aviso; el error es el tache/);
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it('shows a warning with the circle with an exclamation mark and an error with the cross wherever it tells them, never with a triangle', () => {
		const icon = (name: string) => states.find((one) => one.name === name)!.icon;
		expect([icon('success'), icon('warning'), icon('danger')]).toEqual((['done', 'attention', 'failed'] as const).map((status) => STATUS_SYMBOLS[status].shapes[0].d));
		expect(baseSet.find((one) => one.name === 'error')!.d).toBe(STATUS_SYMBOLS.attention.shapes[0].d);
		expect(source('pages/foundations/iconography.svelte')).toContain("symbols: ['check_circle', 'info', 'error', 'cancel']");
		expect(source('docs/images/loading-and-error.svelte')).toContain(STATUS_SYMBOLS.failed.shapes[0].d);
		// The example of an upload with an error is the component, which takes the symbol from its list
		expect(source('docs/file-upload/in-a-row.svelte')).toMatch(/error: '/);
		for (const name of ['Upload', 'FileUpload']) expect(source(`../../../components/${name}/${name}.svelte`)).toContain('FAILED = STATUS_SYMBOLS.failed.shapes[0].d');
		expect(source('pages/foundations/accent-palette.svelte')).not.toContain('triángulo');
	});

	it('Statuses lists the eight symbols and says which are drawn with the same stroke', async () => {
		const page = await openManual('foundations/statuses', { width: 1440, height: 900 });
		try {
			const rows = await page.raw.$$eval('section[data-section="status-symbols"] li[data-status]', (items) =>
				items.map((item) => ({ status: (item as HTMLElement).dataset.status, source: (item as HTMLElement).dataset.source, path: item.querySelector('svg > *')!.outerHTML }))
			);
			expect(rows.map((row) => row.status)).toEqual(ORDER);
			for (const row of rows) expect(row.source, row.status).toBe(STATUS_SYMBOLS[row.status as Status].source);
			expect(rows.filter((row) => row.source === 'drawn').map((row) => row.status)).toEqual(['running', 'waiting', 'paused']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('Iconography no longer tells the statuses and links to their page', async () => {
		const page = await openManual('foundations/iconography', { width: 390, height: 844 });
		try {
			expect(await page.raw.locator('main :is([data-status], li[data-tone], [data-section="status-symbols"])').count()).toBe(0);
			expect(await page.raw.locator('main section[data-section="rules"] .see a[href*="doc=foundations/statuses"]').count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);
});
