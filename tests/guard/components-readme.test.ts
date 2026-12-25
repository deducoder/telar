import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { components, relativeImports } from './components';
import { declaredProps, explains, formProblems, listed, propDifferences, told } from './components-readme';
import { readmes } from './readmes';
import { scratchDir } from './scratch';

const root = fileURLToPath(new URL('../../', import.meta.url));

const names = components(root).map(({ name }) => name);

const read = (name: string, file: string) => readFileSync(join(root, 'components', name, file), 'utf8');
const readme = (name: string) => (existsSync(join(root, 'components', name, 'README.md')) ? read(name, 'README.md') : '');

/** What a component imports from `components/`: another component by its name, a shared helper as `shared/<name>`, its own by its name. */
function pieces(source: string): string[] {
	return [...new Set(relativeImports(source).map((from) => from.replace(/^\.\.\/(?=shared\/)|^.*\//, '').replace(/\.(svelte|js)$/, '')))].sort();
}

describe('the README of each component', () => {
	it('is there for the 52 of them', () => {
		expect(names.length).toBeGreaterThanOrEqual(52);
		expect(names.filter((name) => !readme(name))).toEqual([]);
	});

	it('is titled with its name and says what the component is before its first section', () => {
		for (const name of names) {
			const [title, ...rest] = readme(name).split(/^## /m)[0].trim().split('\n');
			expect(title, name).toBe(`# ${name}`);
			expect(rest.join(' ').trim(), name).not.toBe('');
		}
	});

	it('has only the sections of its import, its use, its API, its pieces and its tests, in that order, with code only in the first two', () => {
		for (const name of names) expect(formProblems(name, readme(name)), name).toEqual([]);
	});

	it('leaves a blank line before each heading', () => {
		for (const name of names) {
			const lines = readme(name).split('\n');
			expect(lines.filter((line, at) => at > 0 && /^## /.test(line) && lines[at - 1] !== ''), name).toEqual([]);
		}
	});

	it('says what each of its test files checks, and names no other', () => {
		for (const name of names) {
			const files = readdirSync(join(root, 'components', name, 'tests')).map((file) => `tests/${file}`);
			expect(listed(readme(name), ['Tests']).sort(), name).toEqual(files.sort());
			expect(readme(name), name).not.toMatch(/^\| `tests\/[^`]+` \|\s*\|$/m);
		}
	});

	it('finds a piece whose import is written over several lines', () => {
		const source = "\timport type { Snippet } from 'svelte';\n\timport {\n\t\trelease,\n\t\tCLOSE_SPEED\n\t} from '../shared/sheet-drag';\n\timport '../shared/hold.js';\n";
		expect(pieces(source)).toEqual(['shared/hold', 'shared/sheet-drag']);
	});

	it('lists the pieces it is made of: what it imports from components/, and no other', () => {
		for (const name of names) expect(listed(readme(name), ['Internal pieces']).sort(), name).toEqual(pieces(read(name, `${name}.svelte`)));
	});
});

describe('what the README of each component says', () => {
	const said = (name: string) => told(readme(name));
	/** The README of Telar, the one of each folder and the one of every component, for what none of them says any more. */
	const everywhere = [...readmes(root).map((path) => readFileSync(join(root, path), 'utf8')), ...names.map(readme)].join('\n');
	/** Its section `Use` alone. */
	const use = (name: string) => readme(name).split('\n## Use\n')[1]?.split('\n## ')[0] ?? '';
	/** The row of one of its props. */
	const row = (name: string, prop: string) => readme(name).split('\n').find((line) => line.startsWith(`| \`${prop}\` |`)) ?? '';

	it('shows how to import each one by the public path of the package', () => {
		for (const name of names) expect(readme(name), name).toContain(`## Import\n\n\`\`\`js\nimport ${name} from "@deducoder/telar/components/${name}.svelte";\n\`\`\``);
	});

	it('explains every prop that the product has to pass to each one, in its cell or in Use', () => {
		const missing = names.flatMap((name) => declaredProps(read(name, `${name}.svelte`)).filter((one) => !one.optional && !explains(readme(name), one.name)).map((one) => `${name}: \`${one.name}\``));
		expect(missing).toEqual([]);
	});

	it('says every text that a component brings by default, in Spanish, in the row of the prop that changes it', () => {
		const texts = (name: string) =>
			listed(readme(name), ['Props']).filter((prop) => {
				const byDefault = row(name, prop).split(/(?<!\\)\|/)[3].trim();
				return /(label|labels|text|title|message|placeholder|count)$/i.test(prop) && !['', "`''`"].includes(byDefault) && !byDefault.startsWith('obligatorio');
			});
		expect(Object.fromEntries(names.map((name) => [name, texts(name)] as const).filter(([, found]) => found.length > 0))).toEqual({
			Choice: ['placeholder', 'count', 'doneLabel', 'closeLabel'],
			// Not a text of Telar: the name of the section, that the product gives
			Contents: ['openLabel'],
			CopyButton: ['copiedLabel', 'errorLabel'],
			DatePicker: ['refusedText', 'placeholder', 'clearLabel', 'yearsLabel', 'prevLabel', 'nextLabel'],
			Field: ['clearLabel', 'showLabel', 'hideLabel'],
			OverviewCard: ['settingsLabel'],
			RangeField: ['hourLabel', 'minuteLabel', 'placeholder', 'clearLabel', 'yearsLabel', 'refusedText'],
			Scanner: ['label'],
			Sheet: ['backLabel', 'discardTitle', 'discardMessage', 'discardLabel', 'keepLabel'],
			// Not a text of Telar either: its `viewLabel`
			SidePanel: ['panelLabel'],
			Stepper: ['removeLabel'],
			Steps: ['statusLabels', 'heldLabel', 'countLabel'],
			TimePicker: ['placeholder', 'clearLabel', 'hourLabel', 'minuteLabel']
		});
		for (const arrow of ['prevLabel', 'nextLabel']) expect(row('RangeField', arrow)).toContain('como en `DatePicker`');
		expect(row('SheetDelete', 'confirm')).toContain('`cancelLabel` es "Cancelar" por omisión');
		expect(row('TimePicker', 'invalidText')).toContain('Sin él lo dice Telar');
	});

	it('Button: the spin and the skeleton take their times from tokens and stand still with less motion', () => {
		expect(said('Button')).toMatch(/El `t-spin` da una vuelta en `--motion-spin` \(800 ms\) y el esqueleto `t-skel` late en `--motion-pulse` \(1600 ms\); con menos movimiento los dos quedan quietos/);
		expect(everywhere).not.toMatch(/pulsa en opacidad/);
	});

	it('Stepper: the small one removes, with the place it leaves', () => {
		expect(use('Stepper')).toMatch(/onremove/);
		expect(use('Stepper')).toMatch(/RemovedPlace/);
	});

	it('EditableList and SortableLinks: which text is a function, and what it receives', () => {
		expect(row('EditableList', 'announce')).toContain('una función que recibe la fila, su posición y el total y arma la frase que se lee tras moverla');
		expect(row('SortableLinks', 'announce')).toContain('una función que recibe el elemento, su posición y el total y arma la frase que se lee tras moverlo, como "Elemento uno, posición 3 de 8"');
	});

	it('Sortable: the others make room for the row being dragged and it lands with the spring, with no line', () => {
		const text = said('Sortable');
		expect(text).toMatch(/los demás elementos se recorren para abrirle espacio donde caerá/);
		expect(text).toMatch(/llega a ese espacio con `--spring` en `--motion-slide`, también si se suelta en su mismo lugar/);
		expect(text).toMatch(/Con movimiento reducido cambian de lugar sin deslizarse/);
		expect(text).not.toMatch(/línea de acento/);
	});

	it('CodeBlock: its tabs, its syntax tokens, the copy of the chosen tab and the 2 s of "Copiado"', () => {
		const block = said('CodeBlock');
		for (const prop of ['svelte', 'html', 'compact']) expect(explains(readme('CodeBlock'), prop), prop).toBe(true);
		expect(block).toMatch(/pestañas Svelte y HTML/);
		expect(block).toContain('`--code-keyword`, `--code-tag`, `--code-attr` y `--code-string`');
		expect(block).toMatch(/nunca se cortan ni se parten/);
		expect(block).toMatch(/código de la pestaña elegida/);
		expect(block).toMatch(/por 2 s/);
		expect(block).toMatch(/en el teléfono conserva ese tamaño: el bloque lleva `text-size-adjust: 100%`/);
	});

	it('Disclosure: it reveals the body with a clip and slides its following siblings with transform, opening in 200 ms and closing faster', () => {
		const text = said('Disclosure');
		expect(text).toMatch(/sin animar alto, margen ni rejilla/);
		expect(text).toMatch(/recorte/);
		expect(text).toMatch(/hermanos siguientes/);
		expect(text).toMatch(/`transform`/);
		expect(text).toMatch(/se abre en 200 ms con `--ease-out` y lo que guarda llega entero cuando el borde ya pasó/);
		expect(text).toMatch(/se cierra más rápido, en 150 ms con `--ease-in`/);
	});

	it('Disclosure: what is outside its container jumps and what reduced motion does', () => {
		expect(said('Disclosure')).toMatch(/fuera de ese contenedor[^.]*de golpe/);
		expect(said('Disclosure')).toMatch(/prefers-reduced-motion[^.]*120 ms/);
	});

	it('CardRow: its class, its cards and its label', () => {
		expect(said('CardRow')).toContain('`t-cardrow`');
		expect(said('CardRow')).toContain('t-card--feature');
		expect(said('CardRow')).toContain('`label`');
	});

	it('CardRow: it is for 2 to 6 items and the component does not enforce it', () => {
		expect(said('CardRow')).toContain('Es para 2 a 6 elementos');
		expect(said('CardRow')).toContain('el componente no los cuenta ni los limita');
	});

	it('CardRow: it stops at each card, 16 from the edge, and it never advances by itself', () => {
		expect(said('CardRow')).toContain('se detiene en cada tarjeta, alineada al inicio, a 16 del borde');
		expect(said('CardRow')).toContain('Ninguna fila avanza sola');
	});

	it('CardRow: it runs to the edge of the screen, the next card peeks and there is no scrollbar', () => {
		expect(said('CardRow')).toContain('Llega hasta el borde de la pantalla');
		expect(said('CardRow')).toContain('la tarjeta siguiente se asoma');
		expect(said('CardRow')).toContain('no se ve la barra de desplazamiento');
	});

	it('TimeLeft: which texts are functions, what each one receives and which one is optional', () => {
		expect(row('TimeLeft', 'label')).toContain('una función que recibe los minutos y arma el texto junto al reloj, por ejemplo "12 min"');
		expect(row('TimeLeft', 'announce')).toContain('otra función de los minutos que arma la frase que oyen los lectores de pantalla (por omisión, `label`)');
		expect(row('TimeLeft', 'announce')).not.toContain('obligatorio');
	});

	it('Toast: it only confirms, in 4 s, and has no action', () => {
		expect(said('Toast')).toMatch(/4 s, siempre/);
		expect(said('Toast')).toMatch(/no lleva acción/);
		expect(said('Toast')).not.toMatch(/undoLabel|onundo|6 s/);
	});

	it('Toast: its gestures of the phone, hold, drag up, dismiss and reduced motion', () => {
		const toast = said('Toast');
		expect(toast).toMatch(/mantener presionado/i);
		expect(toast).toMatch(/is-held/);
		expect(toast).toMatch(/2 s/);
		expect(toast).toMatch(/8 px/);
		expect(toast).toMatch(/un tercio/);
		expect(toast).toMatch(/32 px/);
		expect(toast).toMatch(/0\.5 px\/ms/);
		expect(toast).toMatch(/--spring/);
		expect(toast).toMatch(/--motion-exit/);
		expect(toast).toMatch(/sube 8 más y se desvanece acelerando, en `--motion-base` con `--ease-in`/);
		expect(toast).toMatch(/no se encoge, ni su texto: solo se aclara/);
		expect(toast).toMatch(/Quitarlo con el gesto llama a `ondismiss`/);
		expect(toast).toMatch(/movimiento reducido/i);
	});

	it('Toast: everywhere, dragged up it lightens and does not shrink', () => {
		expect(readme('Toast')).not.toMatch(/(?<!no )se encoge/);
		expect(said('Toast')).toContain('al deslizarlo hacia arriba se aclara y se desvanece, sin encogerse');
	});

	it('DesktopShell: a screen that also goes on a phone has one instruction, AppShell', () => {
		expect(said('DesktopShell')).toContain('Una pantalla que también va en teléfono usa `AppShell`');
		expect(said('DesktopShell')).not.toMatch(/el producto decide|barra de pestañas/);
	});

	it('Layer: a field is focused where the panel ends, for Safari of an iPhone that scrolls to a field focused below the screen', () => {
		expect(said('Layer')).toContain('Un campo de texto lo enfoca con el panel en su lugar final y sin desplazar la pantalla, aunque la hoja todavía venga subiendo');
	});

	it('Layer: its first control is focused with no ring after a finger or a mouse, and the ring appears with a key', () => {
		expect(said('Layer')).toMatch(/sin el anillo de foco/i);
		expect(said('Layer')).toMatch(/con el dedo o el mouse/i);
		expect(said('Layer')).toMatch(/primera tecla/i);
	});

	it('Sheet: doneLabel is the text of the check, with no fixed action and the migration from action and headerEnd', () => {
		expect(said('Sheet')).toContain('`doneLabel`');
		expect(said('Sheet')).toContain('t-iconbtn--primary');
		expect(said('Sheet')).toContain('ninguna fija abajo');
		expect(said('Sheet')).toContain('`action` y `headerEnd` ya no existen');
	});

	it('Sheet: the head has at most one button on the right, never a menu, and the section has its check', () => {
		expect(said('Sheet')).toContain('a lo más un botón a la derecha, nunca un menú');
		expect(said('Sheet')).toContain('Su check lo nombra el producto con `doneLabel`');
	});

	it('Sheet: the row opens the item, its menu has the rest, Eliminar is confirmed and Agregar goes at the end of the list', () => {
		expect(said('Sheet')).toContain('`t-row t-row--open`');
		expect(said('Sheet')).toContain('`Menu`');
		expect(said('Sheet')).not.toContain('`ActionSheet`');
		expect(said('Sheet')).toContain('`Dialog` con `role="alertdialog"`');
		expect(said('Sheet')).toContain('agregar otro va al final de la lista');
		expect(said('Sheet')).toContain('`ItemRows`');
	});

	it('Sheet: one of switches has no check, and a mixed one saves only its fields with it', () => {
		expect(said('Sheet')).toContain('Una hoja hecha solo de switches no lleva `doneLabel`: no hay check');
		expect(said('Sheet')).toContain('el check de `doneLabel` guarda solo los campos');
		expect(everywhere).not.toMatch(/no lleva `action`|`action` guarda/);
	});

	it('Sheet: what one of a phone brings into view stays above the bottom of the screen', () => {
		expect(said('Sheet')).toContain('lo que se trae a la vista dentro de ella queda sobre el borde de la pantalla');
	});

	it('SidePanel: the actions go at the end of the content, in two columns or full width, scrolling with it and never fixed', () => {
		const panel = said('SidePanel');
		expect(panel).toContain('`actions` cierra el contenido de la hoja');
		expect(panel).toContain('las acciones son el par de decisiones (`t-decide`): dos van en dos columnas iguales, la secundaria a la izquierda y la principal a la derecha, y si alguna etiqueta no cabe en media fila se apilan a todo el ancho con la principal arriba');
		expect(panel).toContain('una sola va a todo el ancho');
		expect(panel).toContain('nunca fijo abajo');
	});

	it('SidePanel: the head has close, title and time, at most the view mode at the right, no check and no menu, and the options live in the card', () => {
		const panel = said('SidePanel');
		expect(panel).toContain('cerrar a la izquierda, el título y la hora al centro');
		expect(panel).toContain('en tableta (600 o más) el modo de vista (`open_in_full`');
		expect(panel).toContain('en el teléfono nada; no lleva check ni menú');
		expect(panel).toContain('solo el panel de escritorio conserva su botón de opciones');
		expect(everywhere).not.toContain('La hoja de `SidePanel` en el teléfono conserva su cabecera');
	});

	it('SidePanel: while a decision is busy the detail does not close and the product keeps the other decision still', () => {
		const panel = said('SidePanel');
		expect(panel).toContain('Con `busy` (una decisión está corriendo) el detalle no se cierra');
		expect(panel).toContain('ni ella, ni Escape, ni el velo, ni deslizar hacia abajo cierran');
		expect(panel).toContain('deja sin responder la otra decisión');
	});

	it('SidePanel: it names the DetailSheet scenario and leaves leaving the column and the toast to the product', () => {
		expect(said('SidePanel')).toContain('El escenario `DetailSheet` muestra la composición completa de una lista');
		expect(said('SidePanel')).toContain('es del producto, no de `SidePanel`');
	});

	it('SidePanel: onoptions is not called below 1024, declared as a breaking change with how to migrate', () => {
		const panel = said('SidePanel');
		expect(panel).toContain('**Cambio incompatible:** `onoptions` ya no se llama por debajo de 1024');
		expect(panel).toContain('las opciones de un elemento se abren desde el menú de su tarjeta o fila');
		expect(panel).toContain('en la hoja de teléfono y tableta no hay botón de opciones');
	});

	it('SideNav: its width is measured just before the change and not at mount, for a screen Safari mounts before its styles apply', () => {
		expect(said('SideNav')).toContain('El ancho que tenía se mide justo antes de cambiar y no al montar, porque Safari puede montar la pantalla antes de aplicar sus estilos.');
	});

	it('OnThisPage: how the bar with progress is chosen, the texts of the product it takes and what it shows and does', () => {
		const text = said('OnThisPage');
		for (const one of ['`progress`', '`where`', '`title`', '`position`', '`t-tocbar`', '`address={false}`']) expect(text, one).toContain(one);
		for (const prop of ['progress', 'where', 'title', 'position', 'address']) expect(explains(readme('OnThisPage'), prop), prop).toBe(true);
		expect(text).not.toContain('`rail`');
		expect(text).toContain('la sección en pantalla, su posición entre el total (las subsecciones también cuentan) y un segmento de avance por sección');
		expect(text).toContain('La barra solo dice dónde va la página: no es un botón, no abre lista ni hoja y no lleva flechas; las secciones se eligen en el riel o en la fila');
		for (const gone of ['`previousLabel`', '`nextLabel`']) expect(text, gone).not.toContain(gone);
		expect(text).not.toContain('abre las secciones en una `Sheet`');
		expect(text).toContain('Con una sola sección muestra solo su nombre y sin secciones no se dibuja');
	});

	it('OnThisPage: the rules of use of that bar, and that the sections may scroll in a box of their own', () => {
		const text = said('OnThisPage');
		expect(text).toContain('Un nombre largo pasa a dos líneas y no se corta');
		expect(text).toContain('La barra no se queda fija por sí sola');
		expect(text).toContain('junto al riel, que es donde se eligen las secciones');
		expect(text).toContain('un contenedor con desplazamiento propio');
		expect(text).toContain('Sin `progress`, el riel y la fila se ven y funcionan igual');
	});

	it('CommandPalette: its rules of use, one that answers to the keys, kept mounted, a button on a phone, its recents and its groups', () => {
		const rules = use('CommandPalette').split('Reglas de uso:')[1] ?? '';
		for (const one of [/shortcut=\{false\}/, /puest[ao] aunque esté cerrada/, /botón/, /storageKey/, /kind/, /verbo/]) expect(rules).toMatch(one);
	});

	it('Contents: the name of a group is smaller with more air above, and its pages go one step further in than it', () => {
		expect(said('Contents')).toContain('cada familia lleva su etiqueta (`t-contents-group`, 12/16, 500 y gris, con 16 arriba) dentro del nivel');
		expect(said('Contents')).toContain('y sus páginas entran 12 más que ella, con la píldora de la abierta; un nivel sin etiqueta deja sus páginas donde estaban');
		expect(everywhere).not.toContain('`t-contents-group`, 13 y gris');
	});

	it('Contents: the open page is brought into view in the box the list scrolls in, and the page itself never moves for it', () => {
		expect(said('Contents')).toContain('La página abierta se trae a la vista en la caja en que se desplaza la lista');
		expect(said('Contents')).toContain('una lista que pasa con la página nunca mueve la página');
	});
});

describe('a prop explained in a README', () => {
	const probed = (body: string) => `# Probe\n\nWhat it is.\n\n${body}`;
	const cell = (text: string) => probed(`## Props\n\n| Prop | Tipo | Por omisión | |\n|---|---|---|---|\n| \`one\` | \`'a' \\| 'b'\` | obligatorio | ${text} |\n`);

	it('has a text in its cell, or is named in Use', () => {
		expect(explains(cell('enlazable; lo elegido'), 'one')).toBe(true);
		expect(explains(probed('## Use\n\nCon `one` pasa algo.\n'), 'one')).toBe(true);
	});

	it('is not explained by its row alone, with an empty cell or one that only says it is required, bound or its type', () => {
		for (const text of ['', 'obligatorio', 'enlazable', '`() => void`']) expect(explains(cell(text), 'one'), text).toBe(false);
	});
});

describe('the form of the README of a component', () => {
	const shown = '## Import\n\n```js\nimport Probe from "@deducoder/telar/components/Probe.svelte";\n```\n\n';
	const probed = (body: string) => formProblems('Probe', `# Probe\n\nWhat it is.\n\n${body}`);
	const tests = '## Tests\n\n| Archivo | |\n|---|---|\n';

	it('takes how the component is imported and used, with its examples, before its tables', () => {
		expect(probed(`${shown}## Use\n\nA rule.\n\n\`\`\`svelte\n<Probe />\n\`\`\`\n\n## Props\n\n${tests}`)).toEqual([]);
	});

	it('fails with a section it may not have, or out of its order', () => {
		expect(probed(`${shown}## States\n\n${tests}`)).toEqual(['Probe: `States` is not a section of a README', 'Probe: its sections are not in order: Import, States, Tests']);
		expect(probed(`${shown}## Props\n\n## Use\n\n${tests}`)).toEqual(['Probe: its sections are not in order: Import, Props, Use, Tests']);
	});

	it('fails with code in its tables, or a heading under a section', () => {
		expect(probed(`${shown}## Props\n\n\`\`\`js\none();\n\`\`\`\n\n${tests}`)).toEqual(['Probe: it has code out of Import and Use']);
		expect(probed(`${shown}## Use\n\n### One\n\n${tests}`)).toEqual(['Probe: it has a heading under a section']);
	});

	it('fails with an import that is not the public path of the component, with none, and with no tests', () => {
		expect(probed(`${shown.replace('@deducoder/telar/components/Probe', './Probe')}${tests}`)).toEqual(['Probe: its Import is not its public path']);
		expect(probed(shown)).toEqual(['Probe: it does not say its tests']);
		expect(probed(tests)).toEqual(['Probe: it does not say how it is imported']);
	});
});

const temporary: string[] = [];

afterEach(() => {
	for (const dir of temporary.splice(0)) rmSync(dir, { recursive: true, force: true });
});

/** A scratch repository with one component, `Probe`, and its README. */
function probe(props: string, text: string): string {
	const dir = scratchDir('readme');
	temporary.push(dir);
	const files = { 'components/Probe/Probe.svelte': `<script lang="ts">\n\tinterface Props {\n${props}\n\t}\n\tlet {}: Props = $props();\n</script>\n`, 'components/Probe/README.md': text };
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(dir, path)), { recursive: true });
		writeFileSync(join(dir, path), content);
	}
	return dir;
}

const rows = (heading: string, ...names: string[]) => `## ${heading}\n\n| Nombre | |\n|---|---|\n${names.map((name) => `| \`${name}\` | |`).join('\n')}\n\n`;

describe('the props of each component and the rows of its README', () => {
	it('are the same in the 52 of them', () => {
		expect(propDifferences(root)).toEqual([]);
	});

	it('are read from the four tables of props, snippets, events and internal props, whatever shape each one has', () => {
		const props = [
			'\t\t/** A doc with a `fake: string` inside. */',
			'\t\tlabel: string;',
			'\t\twords?: { none: string; join: (parts: string[]) => string };',
			'\t\tformat(value: number): string;',
			'\t\tchildren: Snippet;',
			'\t\tonclose?: () => void;',
			"\t\t'aria-label'?: string;",
			'\t\tinternalEnd?: Snippet;'
		].join('\n');
		const text = rows('Props', 'label', 'words', 'format', 'aria-label') + rows('Snippets', 'children') + rows('Events', 'onclose') + rows('Internal props', 'internalEnd') + rows('Tests', 'tests/Probe.test.ts');
		expect(propDifferences(probe(props, text))).toEqual([]);
	});

	it('fails with the component and the prop when Props has one that the README does not', () => {
		const dir = probe('\t\tlabel: string;\n\t\thint?: string;', rows('Props', 'label'));
		expect(propDifferences(dir)).toEqual(['Probe: `hint` is in Props and not in its README']);
	});

	it('fails with the component and the prop when the README has one that Props does not', () => {
		const dir = probe('\t\tlabel: string;', rows('Props', 'label') + rows('Events', 'onclose'));
		expect(propDifferences(dir)).toEqual(['Probe: `onclose` is in its README and not in Props']);
	});

	it('fails when the README names a prop twice', () => {
		const dir = probe('\t\tlabel: string;', rows('Props', 'label') + rows('Snippets', 'label'));
		expect(propDifferences(dir)).toEqual(['Probe: `label` is in its README more than once']);
	});
});
