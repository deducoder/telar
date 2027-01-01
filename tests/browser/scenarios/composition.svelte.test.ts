// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { flushSync, mount, unmount, type Component } from 'svelte';
import ExtendedSheetWithSection from './ExtendedSheetWithSection.svelte';
import ItemRows from './ItemRows.svelte';
import LongPageLayers from './LongPageLayers.svelte';

let mounted: Record<string, unknown> | undefined;
const errors: string[] = [];
const failed = (event: ErrorEvent) => errors.push(event.message);

function open(scenario: Component<any>) {
	mounted = mount(scenario, { target: document.body });
	flushSync();
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const one = (selector: string) => {
	const found = all(selector);
	expect(found, selector).toHaveLength(1);
	return found[0];
};
const press = (target: HTMLElement) => {
	target.click();
	flushSync();
};
/** The fields inside a sheet that a label names. */
const labelled = (name: string) => all('.t-sheet label').filter((label) => label.textContent!.trim() === name).map((label) => (label as HTMLLabelElement).control!);
/** Whether a pane of the sheet that is not the one in use keeps it out of sight. */
const hidden = (node: HTMLElement) => !!node.closest('[style*="display: none"], [hidden]');

beforeEach(() => {
	window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
	vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
	errors.length = 0;
	addEventListener('error', failed);
});

afterEach(() => {
	if (mounted) unmount(mounted);
	mounted = undefined;
	document.body.innerHTML = '';
	removeEventListener('error', failed);
	vi.restoreAllMocks();
});

describe('a page of items with its editing sheet, a question and a notice over it', () => {
	it('has the items behind, the sheet that edits one, a destructive question and the notice of the save', () => {
		open(LongPageLayers);
		expect(all('a.t-card--photo').length).toBeGreaterThanOrEqual(20);
		expect(all('.t-sheet')[0].textContent).toContain('Editar elemento');
		expect(one('.t-dialog').textContent).toContain('¿Eliminar este elemento?');
		expect(all('.t-dialog .t-btn--destructive')).toHaveLength(1);
		expect(all('[role="status"], [role="alert"]')[0].textContent).toContain('Elemento guardado');
	});
});

describe('a form in an extended sheet, with its details in a section', () => {
	it('opens the details section from its row, with its two fields', () => {
		open(ExtendedSheetWithSection);
		expect(one('#more').textContent).toContain('Detalles');
		expect(all('#inside').filter((field) => !hidden(field))).toEqual([]);
		press(one('#more'));
		expect(hidden(one('#inside'))).toBe(false);
		expect(labelled('Monto extra').map((field) => field.id)).toEqual(['inside']);
		expect(labelled('Tiempo')).toHaveLength(1);
	});
});

describe('a list of items with a sheet to edit them', () => {
	it('adds an option after removing one, without repeating the name of another', () => {
		open(ItemRows);
		press(all('.t-row-open')[0]);
		press(one('.t-sheet a[href="#opciones"]'));
		const section = one('.t-sheet[aria-label="Opciones"]');
		press(section.querySelector<HTMLElement>('button[aria-label="Quitar Opción uno"]')!);
		press(section.querySelector<HTMLElement>('#add-option')!);
		press(section.querySelector<HTMLElement>('#add-option')!);
		const names = [...section.querySelectorAll('#options .t-row > span')].map((name) => name.textContent);
		expect(names).toEqual(['Opción dos', 'Opción 3', 'Opción 4']);
		expect(new Set(names).size).toBe(names.length);
		expect(errors).toEqual([]);
	});
});
