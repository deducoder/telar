import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { families } from './manual/routes';
import type { Docs } from './manual/docs/types';
import { docs as codeDisplay } from './manual/docs/code-display';
import { docs as qrCode } from './manual/docs/qr-code';
import { docs as badges } from './manual/docs/badges';
import { docs as datePicker } from './manual/docs/date-picker';
import { docs as autocomplete } from './manual/docs/autocomplete';
import { docs as timePicker } from './manual/docs/time-picker';
import { docs as rangeField } from './manual/docs/range-field';
import { docs as field } from './manual/docs/field';
import { docs as figures } from './manual/docs/figures';
import { docs as inputs } from './manual/docs/inputs';
import { docs as feedback } from './manual/docs/feedback';
import { docs as cards } from './manual/docs/surfaces';
import { docs as dialog } from './manual/docs/dialog';
import { docs as menus } from './manual/docs/menus-and-dialogs';
import { docs as sidePanel } from './manual/docs/side-panel';
import { docs as desktop } from './manual/docs/desktop';
import { docs as navigation } from './manual/docs/navigation';
import { docs as stepsPage } from './manual/docs/steps';
import { docs as breadcrumbs } from './manual/docs/breadcrumbs';
import { docs as progress } from './manual/docs/progress';
import { docs as choice } from './manual/docs/choice';
import { docs as checkbox } from './manual/docs/checkbox';
import { docs as lists } from './manual/docs/lists';
import { docs as selection } from './manual/docs/selection';
import { docs as switchPage } from './manual/docs/switch';
import { docs as meter } from './manual/docs/meter';

const titles = (docs: Docs) => docs.sections.map((section) => section.title);

// A piece is documented on one page of the manual: the page of its own, and no section of another page repeats it
describe('each piece of Telar is documented on only one page of the manual', () => {
	it('leaves Toast and Code display out of Feedback, which has them on their own pages', () => {
		expect(titles(feedback)).not.toContain('Toast');
		expect(titles(feedback)).not.toContain('Code display');
		// Nor its rules: Toast says its own
		expect((feedback.rules ?? []).filter((rule) => /\bun toast\b|\bsolo toast\b/i.test(rule))).toEqual([]);
	});

	it('tells what Code display is on its own page, before its variants: the QR, the code, and the rules of the piece', () => {
		const [first] = codeDisplay.sections;
		expect([first.title, first.level]).toEqual(['Code display', 2]);
		const blocks = first.blocks;
		expect(blocks.find((block) => block.type === 'demo')).toMatchObject({ id: 'code-display', piece: 'CodeDisplay' });
		const rules = blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ');
		expect(rules).toContain('Una sola forma en todas las etapas');
		expect(titles(codeDisplay)).toContain('Code display in a box');
	});

	it('gives QR code its own page, with the rules of its two tiles and of how long its text is, and takes the tiles out of Code display', () => {
		expect(titles(qrCode)).toEqual(['QR code', 'With a caption', 'Size', 'Long texts']);
		const all = (docs: Docs) => [...(docs.rules ?? []), ...docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])))].join(' ');
		for (const rule of ['teja clara de 200', 'la placa chica t-qrtile--small', 'Hasta 180 letras']) {
			expect(all(qrCode)).toContain(rule);
			expect(all(codeDisplay)).not.toContain(rule);
		}
		// The grid of many tiles stays where it was
		expect(all(codeDisplay)).toContain('t-qrgrid');
	});

	it('gives Badge its own page, Badges, with its statuses and its three places, and takes them out of Feedback', () => {
		expect(titles(badges)).toEqual(['Badge', 'Badge statuses', 'Badge in a list', 'Badge in a detail', 'Badge in a card']);
		expect(titles(feedback).filter((title) => title.startsWith('Badge'))).toEqual([]);
		expect((badges.rules ?? []).join(' ')).toContain('Una forma por lista');
		expect((feedback.rules ?? []).join(' ')).not.toContain('Una forma por lista');
	});

	it('gives Breadcrumbs its own page, with a route to go through, a long name and how the bar of On this page takes it', () => {
		expect(titles(breadcrumbs)).toEqual(['Route', 'Long name', 'On this page']);
		expect(breadcrumbs.sections.flatMap((section) => section.blocks).flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['route', 'long-name']);
		expect((breadcrumbs.rules ?? []).join(' ')).toContain('nunca el camino que siguió la persona');
	});

	it('gives Steps its own page, with an example of each drawing and its rules, and takes it out of Navigation and of Feedback', () => {
		expect(titles(feedback)).not.toContain('Steps');
		expect(titles(navigation)).not.toContain('Steps');
		expect(titles(stepsPage)).toEqual(['Vertical', 'When it stops', 'Horizontal', 'Compact', 'One step']);
		expect(stepsPage.sections.flatMap((section) => section.blocks).flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['vertical', 'horizontal', 'compact', 'one-step']);
		expect((stepsPage.rules ?? []).join(' ')).toContain('procesos de 3 a 5 pasos');
	});

	it('gives Progress and Meter a page each, which tell one from the other, and leaves in Feedback only what a wait looks like', () => {
		expect(titles(progress)).toEqual(['Progress', 'Without a value']);
		expect(titles(meter)).toEqual(['Meter', 'Several together']);
		expect((progress.rules ?? []).join(' ')).toContain('Siempre es una barra');
		expect((meter.rules ?? []).join(' ')).toContain('Lleno es un límite');
		for (const docs of [progress, meter]) expect(docs.which!.rows.map(([, use]) => use)).toEqual(expect.arrayContaining(['Progress', 'Meter']));
		expect(readFileSync(new URL('./manual/docs/feedback/loading-and-progress.svelte', import.meta.url), 'utf8')).not.toContain('t-meter');
		const loading = feedback.sections.find((section) => section.id === 'loading-and-progress')!;
		expect(loading.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(' ')).not.toContain('medidor');
		expect(feedback.which!.rows.map(([, use]) => use)).toContain('Progress');
	});

	it('says in the page of Progress and in its README that with less motion only its name explains a bar with no value', () => {
		const section = progress.sections.find((one) => one.id === 'without-a-value')!;
		expect(section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ')).toContain('Para quien pidió menos movimiento la barra se queda quieta a la mitad, y el texto es lo único que lo explica.');
		expect(readFileSync(new URL('../../components/Progress/README.md', import.meta.url), 'utf8')).toContain('Con menos movimiento la barra se queda quieta a la mitad, y el nombre es lo único que lo explica');
	});

	it('gives Field its own page, with its parts and the rules of what is typed in one line, and takes them out of Inputs', () => {
		expect(titles(field)).toEqual(['Field', 'Types', 'Start and end', 'Numbers', 'Answers', 'Password and search']);
		expect(titles(inputs).filter((title) => title.startsWith('Field'))).toEqual([]);
		for (const rule of ['Toda entrada tiene etiqueta visible', 'El error aparece al salir del campo', 'Izquierda ilustra', 'Derecha actúa']) {
			expect((field.rules ?? []).join(' ')).toContain(rule);
			expect((inputs.rules ?? []).join(' ')).not.toContain(rule);
		}
		// What is not a field of one line stays in Inputs
		expect(titles(inputs)).toEqual(expect.arrayContaining(['Text area', 'Code field']));
	});

	it('gives Autocomplete its own page, and the pages next to it send there what is found among many options', () => {
		expect(titles(autocomplete)).toEqual(['Autocomplete', 'No results', 'From the server', 'Answers']);
		for (const page of [field, choice, selection]) expect(page.which?.rows).toContainEqual(['Encontrar una opción entre decenas o cientos', 'Autocomplete']);
	});

	it('gives TimePicker its own page, and the pages next to it send a single time there', () => {
		expect(titles(timePicker)).toEqual(['TimePicker', 'Typed and 12 hours', 'Step and limits', 'Error and optional']);
		for (const page of [field, datePicker]) expect(page.which?.rows).toContainEqual(['Elegir una hora', 'TimePicker']);
		const range = rangeField.sections.find((one) => one.title === 'RangeField')!;
		expect(range.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ')).toContain('una sola hora con <code>TimePicker</code>');
	});

	it('gives DatePicker its own page, and the pages next to it send a single day there', () => {
		expect(titles(datePicker)).toEqual(['DatePicker', 'Another year', 'Limits', 'Error and optional']);
		expect(datePicker.which?.rows).toContainEqual(['Pedir un inicio y un fin', 'RangeField']);
		expect(field.which?.rows).toContainEqual(['Elegir un día', 'DatePicker']);
		const range = rangeField.sections.find((section) => section.title === 'RangeField')!;
		expect(range.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ')).toContain('Un solo día se pide con <code>DatePicker</code>');
	});

	it('gives Choice, Checkbox and Switch a page each, which tell one from the others, and Selection sends to them', () => {
		expect(titles(choice)).toEqual(['One option', 'Several options', 'Fields of an option', 'More than six', 'Error']);
		expect(titles(checkbox)).toEqual(['Checkbox', 'With links', 'Error']);
		expect(titles(switchPage)).toEqual(['Switch', 'Error']);
		for (const docs of [choice, checkbox, switchPage]) expect(docs.which!.rows.map(([, use]) => use)).toEqual(expect.arrayContaining(['Checkbox', 'Switch', 'Choice con multiple']));
		expect(selection.which!.rows.flat().join(' ')).not.toMatch(/MultiChoice|OneChoice/);
		expect(selection.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : []))).join(' ')).not.toMatch(/el único tamaño|kind="rows"/);
	});

	it('says in Lists that only the fields an option of Choice opens go in a group', () => {
		const rules = lists.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []))).join(' ');
		expect(rules).toContain('un grupo solo lleva los que abre una opción de <code>Choice</code>, debajo de su fila');
		expect(rules).not.toContain('un grupo nunca');
	});

	it('gives Figures its own page, which says to show up to four, to write a short value and to tell a change in words', () => {
		expect(titles(figures)).toEqual(['Figures', 'Long values', 'Change']);
		const rules = figures.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []))).join(' ');
		for (const rule of ['Pon hasta cuatro. Con más, ninguna destaca y se lee mejor una lista', 'El valor es corto', 'Dilo con palabras']) expect(rules).toContain(rule);
	});
});

const pageFile = (path: string) => readFileSync(fileURLToPath(new URL(`./manual/pages/${path}.svelte`, import.meta.url)), 'utf8');

// What Surfaces held is told on two pages: what groups content in the page, and what opens over it
describe('the page Surfaces is split in Cards, Menus and Dialog', () => {
	it('keeps the address components/surfaces for Cards, with its cards', () => {
		expect(pageFile('components/surfaces')).toContain("title: 'Cards'");
		expect(titles(cards)).toEqual(['Card', 'Opens its detail', 'Card with actions', 'Brand tints', 'Fixed card', 'Overview card']);
		expect(cards.which?.rows.map((row) => row[1])).toEqual(['Card']);
	});

	it('tells the menu and the action sheet on a page of their own, with their rules', () => {
		expect(pageFile('components/menus-and-dialogs')).toContain("title: 'Menus'");
		expect(titles(menus)).toEqual(['Menu', 'Action sheet']);
		expect(menus.which?.rows.map((row) => row[1])).toEqual(['Menu', 'Action sheet', 'Sheet']);
		const rules = (menus.rules ?? []).join(' ');
		expect(rules).toContain('Nunca una hoja sobre otra hoja');
		expect(rules).toContain('surface-inset');
		expect((cards.rules ?? []).join(' ')).not.toContain('Nunca una hoja');
	});

	it('tells the side panel on a page of its own and no longer in the one of the desktop', () => {
		expect(pageFile('components/side-panel')).toContain("title: 'Side panel'");
		expect(titles(sidePanel)).toEqual(['Side panel']);
		expect(titles(desktop)).toEqual(['Side navigation', 'View dialog', 'Toolbar and wide rows', 'Week view']);
	});

	it('tells the dialog on a page of its own, with its rule', () => {
		expect(pageFile('components/dialog')).toContain("title: 'Dialog'");
		expect(titles(dialog)).toEqual(['Question', 'Task', 'Detail']);
		expect(dialog.which?.rows.map((row) => row[1])).toEqual(['Sheet', 'Dialog', 'Dialog', 'Side panel', 'Dialog']);
		expect((dialog.rules ?? []).join(' ')).toContain('título en pregunta');
		expect((menus.rules ?? []).join(' ')).not.toContain('título en pregunta');
	});
});

const familyOf = (path: string) => pageFile(path).match(/family: '([^']*)', order: (\d+(?:\.\d+)?)/)!;
const titleOf = (path: string) => pageFile(path).match(/title: '([^']*)'/)![1];

// Components is read in six families, as the Artifact «Orden de los componentes» decided: from the most used to the least used in each
const TREE: [string, [string, string][]][] = [
	['Acciones y entrada', [['buttons', 'Buttons'], ['copy-button', 'Copy button'], ['selection', 'Selection'], ['choice', 'Choice'], ['checkbox', 'Checkbox'], ['switch', 'Switch'], ['field', 'Field'], ['date-picker', 'DatePicker'], ['time-picker', 'TimePicker'], ['range-field', 'RangeField'], ['autocomplete', 'Autocomplete'], ['inputs', 'Inputs'], ['scanner', 'Scanner']]],
	['Contenido', [['lists', 'Lists'], ['line-items', 'Line items'], ['locked-row', 'Locked row'], ['photo-cards', 'Photo cards'], ['images', 'Images'], ['badges', 'Badges'], ['code-display', 'Code display'], ['qr-code', 'QR code'], ['tracker', 'Tracker compact'], ['figures', 'Figures'], ['meter', 'Meter']]],
	['Avisos', [['toast', 'Toast'], ['feedback', 'Feedback'], ['progress', 'Progress']]],
	['Superficies', [['surfaces', 'Cards'], ['menus-and-dialogs', 'Menus'], ['dialog', 'Dialog'], ['sheets', 'Sheets'], ['side-panel', 'Side panel'], ['detail-sheet', 'Detail sheet'], ['disclosure', 'Disclosure'], ['command-palette', 'Command palette']]],
	['Navegación', [['navigation', 'Navigation'], ['tab-screen', 'Tab screen'], ['steps', 'Steps'], ['pagination', 'Pagination'], ['tabs', 'Tabs'], ['breadcrumbs', 'Breadcrumbs'], ['on-this-page', 'On this page']]],
	['Estructura', [['desktop', 'Desktop'], ['footer', 'Footer']]]
];

describe('Components is read in six families, each page in the one it belongs to', () => {
	it('lists the six families in this order', () => {
		expect(families.Components).toEqual(TREE.map(([family]) => family));
	});

	it('puts each page in its family and in its place: the most used first', () => {
		for (const [family, pages] of TREE) {
			const found = pages.map(([path]) => ({ path, family: familyOf(`components/${path}`)[1], order: Number(familyOf(`components/${path}`)[2]) }));
			expect(found.map((one) => one.family), family).toEqual(pages.map(() => family));
			expect(found.map((one) => one.order), family).toEqual([...found.map((one) => one.order)].sort((a, b) => a - b));
			expect(pages.map(([path]) => titleOf(`components/${path}`)), family).toEqual(pages.map(([, title]) => title));
		}
	});

	it('has the 44 pages and no other', () => {
		expect(TREE.flatMap(([, pages]) => pages).length).toBe(44);
	});
});

// The lead sentence of a page is read in the manual: it names pages of the manual, never a board of the canvas, which the reader does not see
describe('the lead sentence of each page of Components', () => {
	const root = fileURLToPath(new URL('./manual/pages/components/', import.meta.url));
	const leads = readdirSync(root).map((file) => ({ file, lead: readFileSync(`${root}${file}`, 'utf8').match(/description: '([^']*)'/)![1] }));

	it('names no board of the canvas, with its number, nor its cover', () => {
		expect(leads.length).toBe(44);
		for (const { file, lead } of leads) {
			expect(lead, file).not.toMatch(/\b\d{2}[a-d]?\s+[A-Z]/);
			expect(lead, file).not.toMatch(/portada/i);
			expect(lead, file).not.toMatch(/\b\d{2}[a-d]\b/);
		}
	});

	it('says where a rule lives by the page that has it', () => {
		const lead = (name: string) => leads.find((one) => one.file === `${name}.svelte`)!.lead;
		expect(lead('sheets')).toContain('Menus');
		expect(lead('scanner')).toContain('Sheets');
		expect(lead('detail-sheet')).toContain('Desktop screens');
		expect(lead('disclosure')).toContain('Lists');
	});
});
