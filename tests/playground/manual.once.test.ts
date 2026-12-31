import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';
import { sectionsOfManual } from './manual/sections';
import { docs as qrCode } from './manual/docs/qr-code';
import { docs as avatar } from './manual/docs/avatar';
import { docs as badges } from './manual/docs/badges';
import { docs as datePicker } from './manual/docs/date-picker';
import { docs as autocomplete } from './manual/docs/autocomplete';
import { docs as timePicker } from './manual/docs/time-picker';
import { docs as rangeField } from './manual/docs/range-field';
import { docs as field } from './manual/docs/field';
import { docs as figures } from './manual/docs/figures';
import { docs as inputs } from './manual/docs/inputs';
import { docs as fileUpload } from './manual/docs/file-upload';
import { docs as feedback } from './manual/docs/feedback';
import { docs as cards } from './manual/docs/surfaces';
import { docs as dialog } from './manual/docs/dialog';
import { docs as menus } from './manual/docs/menus-and-dialogs';
import { docs as sidePanel } from './manual/docs/side-panel';
import { docs as desktop } from './manual/docs/desktop';
import { docs as navigation } from './manual/docs/navigation';
import { docs as stepsPage } from './manual/docs/steps';
import { docs as breadcrumbs } from './manual/docs/breadcrumbs';
import { docs as popover } from './manual/docs/popover';
import { docs as progress } from './manual/docs/progress';
import { docs as choice } from './manual/docs/choice';
import { docs as checkbox } from './manual/docs/checkbox';
import { docs as lists } from './manual/docs/lists';
import { docs as select } from './manual/docs/select';
import { docs as selection } from './manual/docs/selection';
import { docs as switchPage } from './manual/docs/switch';
import { docs as tabs } from './manual/docs/tabs';
import { docs as meter } from './manual/docs/meter';

const titles = (docs: Docs) => docs.sections.map((section) => section.title);

// A piece is documented on one page of the manual: the page of its own, and no section of another page repeats it
describe('each piece of Telar is documented on only one page of the manual', () => {
	it('leaves Toast out of Feedback, which has it on its own page', () => {
		expect(titles(feedback)).not.toContain('Toast');
		// Nor its rules: Toast says its own
		expect((feedback.rules ?? []).filter((rule) => /\bun toast\b|\bsolo toast\b/i.test(rule))).toEqual([]);
	});

	it('gives QR code its own page, with the rules of its two tiles and of how long its text is', () => {
		expect(titles(qrCode)).toEqual(['Try it', 'Examples', 'With a caption', 'In a grid', 'With a written code', 'States', 'Size', 'Long texts']);
		const all = (docs: Docs) => [...(docs.rules ?? []), ...docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])))].join(' ');
		for (const rule of ['teja clara de 200', 'la chica (<code>size="small"</code>)', 'Hasta 180 letras']) expect(all(qrCode)).toContain(rule);
	});

	it('gives Badge its own page, Badges, with its statuses and its three places, and takes them out of Feedback', () => {
		expect(titles(badges)).toEqual(['Try it', 'Examples', 'Badge in a list', 'Badge in a detail', 'Badge in a card', 'States', 'Badge statuses']);
		expect(titles(feedback).filter((title) => title.startsWith('Badge'))).toEqual([]);
		expect((badges.rules ?? []).join(' ')).toContain('Una forma por lista');
		expect((feedback.rules ?? []).join(' ')).not.toContain('Una forma por lista');
	});

	it('gives Breadcrumbs its own page, with a route to go through, a long name and how the bar of On this page takes it', () => {
		expect(titles(breadcrumbs)).toEqual(['Try it', 'Examples', 'Going down and up', 'Long name', 'Over tabs', 'States', 'On this page']);
		expect(breadcrumbs.sections.flatMap((section) => section.blocks).flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['route', 'long-name', 'over-tabs']);
		expect((breadcrumbs.rules ?? []).join(' ')).toContain('nunca el camino que siguió la persona');
	});

	it('gives Steps its own page, with an example of each drawing and its rules, and takes it out of Navigation and of Feedback', () => {
		expect(titles(feedback)).not.toContain('Steps');
		expect(titles(navigation)).not.toContain('Steps');
		expect(titles(stepsPage)).toEqual(['Try it', 'Examples', 'On its process screen', 'With little height', 'Away from its process', 'One step', 'States', 'When it stops']);
		expect(stepsPage.sections.flatMap((section) => section.blocks).flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['vertical', 'horizontal', 'compact', 'one-step']);
		expect((stepsPage.rules ?? []).join(' ')).toContain('procesos de 3 a 5 pasos');
	});

	it('says in Steps when to use each drawing and what makes the piece grow', () => {
		const rules = stepsPage.rules!.join(' ').replace(/<[^>]+>/g, '');
		for (const rule of ['En horizontal, nombres cortos. Si son largos, usa vertical', 'Si ocupa dos, la pieza crece', 'Un paso que no aplica no se manda']) expect(rules).toContain(rule);
	});

	it('gives Popover its own page, whose sections have no title of the boxes it draws', () => {
		expect(sectionsOfManual()['components/popover'].map((one) => one.title)).toEqual(['Try it', 'Examples', 'Information', 'Settings of a row', 'Breakdown of a value', 'A field that is saved', 'States', 'Props', 'Which one', 'Rules']);
	});

	it('says in Popover when to use the pieces next to it', () => {
		const uses = popover.which!.rows.map(([, use]) => use);
		for (const piece of ['Tooltip', 'Menu', 'Dialog', 'Sheet']) expect(uses.some((use) => new RegExp(`^${piece}\\b`).test(use)), piece).toBe(true);
	});

	it('says in Tabs which one to use to change of page and to choose a value', () => {
		const which = tabs.which!.rows.flat().join(' ');
		for (const name of ['Tabs', 'LinkSelector', 'OptionGroup']) expect(which).toContain(name);
	});

	it('gives Progress and Meter a page each, which tell one from the other, and leaves in Feedback only what a wait looks like', () => {
		expect(titles(progress)).toEqual(['Try it', 'Examples', 'With buttons', 'Without a value', 'When it ends', 'States']);
		expect(titles(meter)).toEqual(['Try it', 'Examples', 'With buttons', 'Several together', 'In a card', 'States']);
		expect((progress.rules ?? []).join(' ')).toContain('Siempre es una barra');
		expect((meter.rules ?? []).join(' ')).toContain('Lleno es un límite');
		for (const docs of [progress, meter]) expect(docs.which!.rows.map(([, use]) => use)).toEqual(expect.arrayContaining(['Progress', 'Meter']));
		const loading = feedback.sections.find((section) => section.id === 'loading-and-progress')!;
		expect(loading.blocks.filter((block) => block.type === 'demo')).toEqual([]);
		expect(loading.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(' ')).not.toContain('medidor');
		expect(feedback.which!.rows.map(([, use]) => use)).toContain('Progress');
	});

	it('says in the page of Progress and in its README that with less motion only its name explains a bar with no value', () => {
		expect(progress.rules!.join(' ')).toContain('Para quien pidió menos movimiento la barra se queda quieta a la mitad, y el texto es lo único que lo explica.');
		expect(readFileSync(new URL('../../components/Progress/README.md', import.meta.url), 'utf8')).toContain('Con menos movimiento la barra se queda quieta a la mitad, y el nombre es lo único que lo explica');
	});

	it('gives Field its own page, with its parts and the rules of what is typed in one line, and takes them out of Inputs', () => {
		expect(titles(field)).toEqual(['Try it', 'Examples', 'In a form', 'Answers', 'Password and search', 'States', 'Types', 'Start and end', 'Numbers']);
		expect(titles(inputs).filter((title) => title.startsWith('Field'))).toEqual([]);
		for (const rule of ['Toda entrada tiene etiqueta visible', 'El error aparece al salir del campo', 'Izquierda ilustra', 'Derecha actúa']) {
			expect((field.rules ?? []).join(' ')).toContain(rule);
			expect((inputs.rules ?? []).join(' ')).not.toContain(rule);
		}
		// What is not a field of one line stays in Inputs
		expect(inputs.sections.flatMap((section) => section.components ?? [])).toEqual(['TextArea', 'Stepper', 'EditableList', 'CodeInput']);
	});

	it('gives File upload its own page, with the framing of a photo, takes Upload out of Inputs, and those next to it send there', () => {
		expect(titles(fileUpload)).toEqual(['Try it', 'Examples', 'In a form', 'Photos in a grid', 'Profile photo', 'In a row', 'In a message', 'States', 'Framing a round photo']);
		expect(fileUpload.sections.flatMap((section) => section.components ?? [])).toEqual(['FileUpload', 'CropFrame']);
		for (const page of [inputs, avatar]) expect(page.which!.rows.map(([, use]) => use)).toContain('FileUpload');
		// What is leaving is presented nowhere
		for (const docs of Object.values(import.meta.glob('./manual/docs/*.ts', { eager: true, import: 'docs' }))) expect(JSON.stringify(docs) ?? '').not.toMatch(/\bUpload\b(?! )/);
	});

	it('gives Select its own page, which says when to use it and each piece next to it, and those send there', () => {
		expect(titles(select)).toEqual(['Try it', 'Examples', 'In a header', 'In a bar', 'In a row', 'In a form', 'Long value', 'States']);
		const uses = select.which!.rows.map(([, use]) => use);
		for (const piece of ['Select', 'Select con compact', 'Choice', 'OptionGroup', 'Autocomplete', 'Menu']) expect(uses).toContain(piece);
		for (const page of [choice, selection, autocomplete]) expect(page.which?.rows.map(([, use]) => use)).toContain('Select');
	});

	it('gives Autocomplete its own page, and the pages next to it send there what is found among many options', () => {
		expect(titles(autocomplete)).toEqual(['Try it', 'Examples', 'In a form', 'From and to', 'No results', 'States', 'The list', 'From the server']);
		for (const page of [field, choice, selection]) expect(page.which?.rows).toContainEqual(['Encontrar una opción entre decenas o cientos', 'Autocomplete']);
	});

	it('gives TimePicker its own page, and the pages next to it send a single time there', () => {
		expect(titles(timePicker)).toEqual(['Try it', 'Examples', 'In a form', 'With a switch', 'With days', 'States', 'The panel', 'Typed and 12 hours', 'Step and limits']);
		for (const page of [field, datePicker]) expect(page.which?.rows).toContainEqual(['Elegir una hora', 'TimePicker']);
		const range = rangeField.sections.find((one) => one.id === 'the-boxes')!;
		expect(range.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ')).toContain('una sola hora con <code>TimePicker</code>');
	});

	it('gives DatePicker its own page, and the pages next to it send a single day there', () => {
		expect(titles(datePicker)).toEqual(['Try it', 'Examples', 'In a form', 'With a time', 'With a switch', 'States', 'The calendar', 'Another year', 'Limits']);
		expect(datePicker.which?.rows).toContainEqual(['Pedir un inicio y un fin', 'RangeField']);
		expect(field.which?.rows).toContainEqual(['Elegir un día', 'DatePicker']);
		const range = rangeField.sections.find((section) => section.id === 'the-boxes')!;
		expect(range.blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ')).toContain('Un solo día se pide con <code>DatePicker</code>');
	});

	it('gives Choice, Checkbox and Switch a page each, which tell one from the others, and Selection sends to them', () => {
		expect(titles(choice)).toEqual(['Try it', 'Examples', 'With a total', 'Several options', 'More than six', 'Error', 'States', 'Fields of an option']);
		expect(titles(checkbox)).toEqual(['Try it', 'Examples', 'In a form', 'With links', 'Error', 'Disabled with its reason', 'States']);
		expect(titles(switchPage)).toEqual(['Try it', 'Examples', 'In a group', 'In a detail', 'Disabled with its reason', 'States', 'Error']);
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
		expect(titles(figures)).toEqual(['Try it', 'Examples', 'Over a list', 'In a card', 'With a meter', 'States']);
		const rules = figures.rules!.join(' ');
		for (const rule of ['Pon hasta cuatro. Con más, ninguna destaca y se lee mejor una lista', 'El valor es corto', 'Dilo con palabras']) expect(rules).toContain(rule);
	});
});

const pageFile = (path: string) => readFileSync(fileURLToPath(new URL(`./manual/pages/${path}.svelte`, import.meta.url)), 'utf8');

// What Surfaces held is told on two pages: what groups content in the page, and what opens over it
describe('the page Surfaces is split in Cards, Menus and Dialog', () => {
	it('keeps the address components/surfaces for Cards, with its cards', () => {
		expect(pageFile('components/surfaces')).toContain("title: 'Cards'");
		expect(titles(cards)).toEqual(['Try it', 'Examples', 'Card with actions', 'One next step', 'Finished', 'Opens its detail', 'States', 'When it asks for something', 'When it opens its detail']);
		expect(cards.which?.rows.map((row) => row[1])).toEqual(['Card', 'List', 'Sheet', 'Dialog']);
	});

	it('tells the menu and the action sheet on a page of their own, with their rules', () => {
		expect(pageFile('components/menus-and-dialogs')).toContain("title: 'Menus'");
		expect(titles(menus)).toEqual(['Try it', 'Examples', 'In a list', 'Before deleting', 'Contact', 'States', 'Action sheet']);
		expect(menus.which?.rows.map((row) => row[1])).toEqual(['Menu', 'Sheet', 'Sheet', 'Dialog']);
		const rules = (menus.rules ?? []).join(' ');
		expect(rules).toContain('Nunca una hoja sobre otra hoja');
		expect(rules).toContain('surface-inset');
		expect((cards.rules ?? []).join(' ')).not.toContain('Nunca una hoja');
	});

	it('tells the side panel on a page of its own and no longer in the one of the desktop', () => {
		expect(pageFile('components/side-panel')).toContain("title: 'Side panel'");
		expect(titles(sidePanel)).toEqual(['Try it', 'Examples', 'Beside a list', 'Ask over the panel', 'To read', 'States']);
		expect(titles(desktop)).toEqual(['Try it', 'Examples', 'Open and collapsed', 'A list with its tools', 'A week with appointments', 'States', 'Side navigation', 'Toolbar', 'Week view', 'View dialog']);
	});

	it('tells the dialog on a page of its own, with its rule', () => {
		expect(pageFile('components/dialog')).toContain("title: 'Dialog'");
		expect(titles(dialog)).toEqual(['Try it', 'Examples', 'Question', 'Task', 'Detail', 'States', 'Save from a dialog']);
		expect(dialog.which?.rows.map((row) => row[1])).toEqual(['Sheet', 'Dialog', 'Dialog', 'Sheet', 'Dialog', 'Side panel', 'Dialog']);
		expect((dialog.rules ?? []).join(' ')).toContain('título en pregunta');
		expect((menus.rules ?? []).join(' ')).not.toContain('título en pregunta');
	});
});

const familyOf = (path: string) => pageFile(path).match(/family: '([^']*)', order: (\d+(?:\.\d+)?)/)!;
const titleOf = (path: string) => pageFile(path).match(/title: '([^']*)'/)![1];

// Components is read in six families, as the Artifact «Orden de los componentes» decided: from the most used to the least used in each
const TREE: [string, [string, string][]][] = [
	['Acciones y entrada', [['buttons', 'Buttons'], ['icon-button', 'Icon button'], ['copy-button', 'Copy button'], ['action-bar', 'Action bar'], ['link', 'Link'], ['selection', 'Selection'], ['choice', 'Choice'], ['select', 'Select'], ['checkbox', 'Checkbox'], ['switch', 'Switch'], ['field', 'Field'], ['date-picker', 'DatePicker'], ['time-picker', 'TimePicker'], ['range-field', 'RangeField'], ['slider', 'Slider'], ['autocomplete', 'Autocomplete'], ['chip', 'Chip'], ['file-upload', 'File upload'], ['inputs', 'Inputs']]],
	['Contenido', [['lists', 'Lists'], ['table', 'Table'], ['line-items', 'Line items'], ['locked-row', 'Locked row'], ['page-dots', 'Page dots'], ['images', 'Images'], ['avatar', 'Avatar'], ['badges', 'Badges'], ['time-left', 'Time left'], ['qr-code', 'QR code'], ['figures', 'Figures'], ['meter', 'Meter']]],
	['Avisos', [['toast', 'Toast'], ['feedback', 'Feedback'], ['progress', 'Progress'], ['skeleton', 'Skeleton'], ['tooltip', 'Tooltip']]],
	['Superficies', [['surfaces', 'Cards'], ['menus-and-dialogs', 'Menus'], ['popover', 'Popover'], ['dialog', 'Dialog'], ['sheets', 'Sheets'], ['side-panel', 'Side panel'], ['disclosure', 'Disclosure'], ['command-palette', 'Command palette']]],
	['Navegación', [['navigation', 'Navigation'], ['app-bar', 'App bar'], ['tab-screen', 'Tab screen'], ['steps', 'Steps'], ['pagination', 'Pagination'], ['tabs', 'Tabs'], ['breadcrumbs', 'Breadcrumbs'], ['on-this-page', 'On this page']]],
	['Estructura', [['divider', 'Divider'], ['desktop', 'Desktop'], ['footer', 'Footer']]]
];

describe('Components is read in six families, each page in the one it belongs to', () => {
	it('puts each page in its family and in its place: the most used first', () => {
		for (const [family, pages] of TREE) {
			const found = pages.map(([path]) => ({ path, family: familyOf(`components/${path}`)[1], order: Number(familyOf(`components/${path}`)[2]) }));
			expect(found.map((one) => one.family), family).toEqual(pages.map(() => family));
			expect(found.map((one) => one.order), family).toEqual([...found.map((one) => one.order)].sort((a, b) => a - b));
			expect(pages.map(([path]) => titleOf(`components/${path}`)), family).toEqual(pages.map(([, title]) => title));
		}
	});

	it('has the pages of Components and no other', () => {
		const files = readdirSync(new URL('./manual/pages/components/', import.meta.url)).map((file) => file.replace('.svelte', ''));
		expect(TREE.flatMap(([, pages]) => pages.map(([path]) => path)).sort()).toEqual(files.sort());
	});
});

// The lead sentence of a page is read in the manual: it names pages of the manual, never a board of the canvas, which the reader does not see
describe('the lead sentence of each page of Components', () => {
	const root = fileURLToPath(new URL('./manual/pages/components/', import.meta.url));
	const leads = readdirSync(root).map((file) => ({ file, lead: readFileSync(`${root}${file}`, 'utf8').match(/description: '([^']*)'/)![1] }));

	it('names no board of the canvas, with its number, nor its cover', () => {
		expect(leads.length).toBe(55);
		for (const { file, lead } of leads) {
			expect(lead, file).not.toMatch(/\b\d{2}[a-d]?\s+[A-Z]/);
			expect(lead, file).not.toMatch(/portada/i);
			expect(lead, file).not.toMatch(/\b\d{2}[a-d]\b/);
		}
	});

	it('says where a rule lives by the page that has it', () => {
		const lead = (name: string) => leads.find((one) => one.file === `${name}.svelte`)!.lead;
		expect(lead('sheets')).toContain('Menus');
		expect(lead('disclosure')).toContain('Lists');
	});
});
