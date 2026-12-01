import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';
import { STATUS_SYMBOLS, type Status } from '../../components/shared/status';
import { docs as feedback } from './playground/manual/docs/feedback';
import { docs as lists } from './playground/manual/docs/lists';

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
const source = (path: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/${path}`, import.meta.url)), 'utf8');

describe('the manual shows every status with its symbol (TELAR-322)', () => {
	it('Badge draws each of the eight, with text and compact, with its tone and what it stands for', async () => {
		const page = await openManual('components/feedback', { width: 1440, height: 900 });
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

	it('Badge says that a section uses one form, that the text goes when it fits, and where the badge goes in a row and in a card', () => {
		const rules = (feedback.rules ?? []).join('\n');
		expect(rules).toContain('En una sección, todos los elementos usan la misma forma');
		expect(rules).toContain('Si cabe el texto, va con texto');
		expect(rules).toMatch(/al final.*antes del chevron o del menú/);
		expect(rules).toMatch(/arriba a la derecha de su cabecera/);
		expect(rules).toContain('Notice y toast');
	});

	it('Notice draws ok, warning and error with the symbol of the badge of that state', () => {
		const notice = source('docs/feedback/notice.svelte');
		for (const status of ['done', 'attention', 'failed'] as const) expect(notice, status).toContain(STATUS_SYMBOLS[status].shapes[0].d);
	});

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
			expect(await count('row-or-card-many', '.t-card-head > .t-badge')).toBeGreaterThan(1);
		} finally {
			await page.close();
		}
	}, 60000);

	it('Iconography lists the eight symbols and says which are drawn with the same stroke', async () => {
		const page = await openManual('foundations/iconography', { width: 1440, height: 900 });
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
});
