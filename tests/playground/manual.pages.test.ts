import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { families, groups } from './manual/routes';

const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(join(dir, entry.name)) : entry.name.endsWith('.svelte') ? [join(dir, entry.name)] : []));
const pages = files(root).map((file) => {
	const source = readFileSync(file, 'utf8');
	const declared = source.match(/export const page = \{ title: '([^']*)', group: '([^']*)'(?:, family: '([^']*)')?, order: (\d+(?:\.\d+)?)(?:, description: '([^']*)')? \};/);
	return { path: relative(root, file).replace(/\.svelte$/, ''), title: declared?.[1], group: declared?.[2], family: declared?.[3], order: declared ? Number(declared[4]) : undefined, description: declared?.[5] };
});

describe('the page files of the manual', () => {
	it('every one exports its page with a title, a group of the menu and an order', () => {
		expect(pages.length).toBeGreaterThan(1);
		for (const one of pages) {
			expect(one.title, `${one.path} has no title`).toBeTruthy();
			expect(groups, `${one.path} has an unknown group`).toContain(one.group);
			expect(one.order, `${one.path} has no order`).toBeTypeOf('number');
		}
	});

	it('are kept in the folder of their group and do not share a place inside it', () => {
		const places = new Set<string>();
		for (const one of pages) {
			const folder = one.path.includes('/') ? one.path.split('/')[0] : one.path;
			expect(one.group!.toLowerCase(), one.path).toBe(folder);
			const place = `${one.group}:${one.order}`;
			expect(places.has(place), `${one.path} repeats the order ${one.order}`).toBe(false);
			places.add(place);
		}
	});

	it('declare a family of their group, but Start, which has none', () => {
		for (const one of pages) {
			if (one.group === 'Start') expect(one.family, one.path).toBeUndefined();
			else expect(Object.keys(families).includes(one.group!) && families[one.group as keyof typeof families], one.path).toContain(one.family);
		}
	});

	it('make the families of Components and, after them, of Foundations, each with its pages in its order', () => {
		const menu = Object.entries(families).map(([group, names]) => [
			group,
			names.map((family) => [
				family,
				pages
					.filter((one) => one.group === group && one.family === family)
					.sort((a, b) => a.order! - b.order!)
					.map((one) => one.title)
			])
		]);
		expect(menu).toEqual([
			[
				'Components',
				[
					['Acciones y entrada', ['Buttons', 'Icon button', 'Copy button', 'Action bar', 'Link', 'Selection', 'Choice', 'Select', 'Checkbox', 'Switch', 'Field', 'DatePicker', 'TimePicker', 'RangeField', 'Slider', 'Autocomplete', 'Chip', 'File upload', 'Inputs']],
					['Contenido', ['Lists', 'Table', 'Line items', 'Locked row', 'Page dots', 'Images', 'Avatar', 'Badges', 'Time left', 'QR code', 'Figures', 'Meter']],
					['Avisos', ['Toast', 'Feedback', 'Progress', 'Skeleton', 'Tooltip']],
					['Superficies', ['Cards', 'Menus', 'Popover', 'Dialog', 'Sheets', 'Side panel', 'Disclosure', 'Command palette']],
					['Navegación', ['Navigation', 'App bar', 'Tab screen', 'Steps', 'Pagination', 'Tabs', 'Breadcrumbs', 'On this page']],
					['Estructura', ['Divider', 'Desktop', 'Footer']]
				]
			],
			[
				'Foundations',
				[
					['Color', ['Brand palette', 'UI neutrals', 'Color roles', 'Accent palette']],
					['Tipografía', ['Typography', 'Type scale']],
					['Forma y movimiento', ['Space', 'Layout', 'Radius', 'Motion', 'Iconography', 'States', 'Statuses']],
					['Pantallas y accesibilidad', ['Accessibility', 'Screens and order', 'Screen flows', 'Desktop screens', 'Detail sheet']],
					['Contrato', ['Public API', 'Changes', 'Testing', 'Migration']]
				]
			]
		]);
	});

	it('tell in a sentence what each component of the canvas is, in the words of its board', () => {
		for (const one of pages.filter((page) => page.group === 'Components')) expect(one.description, `${one.path} has no description`).toMatch(/\S.*[.)]$/);
	});
});
