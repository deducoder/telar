// @vitest-environment node
import { readFileSync } from 'node:fs';
import type { Component } from 'svelte';
import { compile } from 'svelte/compiler';
import * as internal from 'svelte/internal/server';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import { codeErrors } from '../guard/types';
import { fresh, propsOf, settled, steady, written, type Attempt, type Chosen } from './manual/attempt';
import { codeOf } from './manual/attempt-code';
import { controlProblems } from './manual/props';
import { exampleOfDemo } from './manual/code';

const attempts = import.meta.glob<Attempt>('./manual/docs/*/*.ts', { eager: true, import: 'attempt' });
const drawings = import.meta.glob<Component<any>>('./manual/docs/*/*.svelte', { eager: true, import: 'default' });
const published = Object.fromEntries(Object.entries(import.meta.glob<Component<any>>('../../components/*/*.svelte', { eager: true, import: 'default' })).map(([file, one]) => [file.replace(/^.*\/|\.svelte$/g, ''), one]));
const sourceOf = (file: string) => readFileSync(new URL(file, import.meta.url), 'utf8');

/** What a person can choose: the example as it opens, each option alone, and each one with every other. */
function choices(attempt: Attempt): Chosen[] {
	const start = fresh(attempt);
	const steps = [
		...attempt.picks.flatMap(({ name, options }) => options.map(([one]) => ({ control: name, turn: (from: Chosen): Chosen => ({ ...from, pick: { ...from.pick, [name]: one } }) }))),
		...attempt.toggles.map(({ name }) => ({ control: name, turn: (from: Chosen): Chosen => ({ ...from, on: { ...from.on, [name]: !from.on[name] } }) }))
	];
	const pairs = steps.flatMap((one, at) => steps.slice(at + 1).filter((other) => other.control !== one.control).map((other) => other.turn(one.turn(start))));
	return [start, ...steps.map(({ turn }) => turn(start)), ...pairs];
}

/** What a code draws, pasted in a product as it is. */
function drawn(code: string): string {
	const names = [...code.matchAll(/^ {2}import (\w+)(?:, \{[^}]*\})? from '@deducoder\/telar\/components\/\1\.svelte';$/gm)].map(([, name]) => name);
	const { js } = compile(code, { generate: 'server', filename: 'Copied.svelte' });
	const body = js.code.replace(/^import .*$/gm, '').replace('export default function', 'return function');
	return html(new Function('$', ...names, body)(internal, ...names.map((name) => published[name])));
}
/** Svelte drops the space at both ends of what an element holds, but not beside an `{#if}` that draws nothing. The copied code has no `{#if}`, so that space is no difference, nor is two together where there is one. The class of its own styles comes from the name of its file, and is none either. */
const ends = (drawing: string) => drawing.replace(/(<[a-z](?:[^<>]*[^<>/])?>)\s+(?=<)/g, '$1').replace(/\s+(?=<\/)/g, '').replace(/>\s+</g, '> <');
const html = (one: Component<any>, props = {}) => ends(render(one, { props }).body.replace(/<!--[\s\S]*?-->/g, '').replace(/ svelte-\w+/g, '')).trim();

const all = Object.entries(attempts).filter(([, attempt]) => attempt).map(([file, attempt]) => ({ file: file.replace('.ts', '.svelte'), attempt }));

/** The props that no control changes: the name of the piece, which is always there, and whether it is open, which its own button changes. Any other prop needs its control. */
const UNCONTROLLED: Record<string, string[]> = { Table: ['texts', 'fill'], ActionBar: ['label', 'scroller'], AppBar: ['scroller', 'moreLabel', 'actionsLabel'], List: ['label'], Select: ['label'], IconButton: ['label'], Popover: ['label', 'open'], Sheet: ['open'], Dialog: ['open'], Menu: ['label', 'open'], SidePanel: ['label', 'open'], CommandPalette: ['open', 'storageKey'], BottomAction: ['label'], CopyButton: ['label'], Field: ['label'], TextArea: ['label'], Stepper: ['decreaseLabel', 'increaseLabel'], Slider: ['label', 'startLabel', 'endLabel', 'decreaseLabel', 'increaseLabel'], EditableList: ['nameLabel', 'moveLabel', 'removeLabel', 'addLabel', 'help', 'announce'], FileUpload: ['label'], CropFrame: ['label', 'zoomInLabel', 'zoomOutLabel', 'ready'], CodeInput: ['label'], Checkbox: ['label'], Switch: ['label'], Choice: ['label'], OptionGroup: ['label'], LazyImage: ['alt'], SwipeRemove: ['removeName'], PageDots: ['position'], QrCode: ['label'], Breadcrumbs: ['label'], Pagination: ['label', 'href', 'pageLabel'], Tabs: ['label'], Steps: ['label', 'statusLabels'], OnThisPage: ['label', 'closeLabel', 'breadcrumbsLabel', 'address', 'current'], Contents: ['label', 'openLabel'], TabBar: ['label', 'scroller'], LinkSelector: ['label', 'scroller'], TabScreen: ['label', 'moreLabel', 'actionsLabel'], SideNav: ['label', 'collapseLabel', 'expandLabel', 'storageKey'], Toolbar: ['viewsLabel', 'filtersLabel', 'clearLabel'], WideRows: ['label'], WeekView: ['label'] };

describe('the code of an example that a person tries', () => {
	it.each(['select', 'icon-button', 'tooltip', 'popover', 'avatar', 'chip', 'file-upload', 'copy-button', 'action-bar', 'link', 'field', 'slider', 'app-bar', 'table'])('is there for the page of %s', (page) => {
		expect(all.map(({ file }) => file)).toContain(`./manual/docs/${page}/try-${page}.svelte`);
	});

	it('is there for each component of the page of buttons', () => {
		for (const name of ['button', 'bottom-action', 'add-button']) expect(all.map(({ file }) => file)).toContain(`./manual/docs/buttons/try-${name}.svelte`);
	});

	it('is there for List, in the page of lists', () => {
		expect(all.map(({ file }) => file)).toContain('./manual/docs/lists/try-list.svelte');
	});

	it('is there for each component of the page of inputs', () => {
		for (const name of ['text-area', 'stepper', 'editable-list', 'code-input']) expect(all.map(({ file }) => file)).toContain(`./manual/docs/inputs/try-${name}.svelte`);
	});

	it.each(all)('draws the same as the example with whatever is chosen, in $file', ({ file, attempt }) => {
		const codes = new Set<string>();
		for (const chosen of choices(attempt)) {
			const props = propsOf(attempt, chosen);
			const code = codeOf(sourceOf(file), props, attempt.names, 'Example.svelte', attempt.parts, attempt.types).svelte;
			expect(drawn(code), JSON.stringify(chosen)).toBe(html(drawings[file], props));
			codes.add(code);
		}
		// Each option says something in the code: one that changes nothing would pass unseen
		expect(codes.size).toBeGreaterThan(choices(attempt).length / 3);
	});

	it.each(all)('has a control for every prop of the README of its component, but for the ones named here, in $file', ({ file, attempt }) => {
		const name = sourceOf(file).match(/<(\w+) [^\n]*\{\.\.\.props\}/)?.[1];
		if (!name) {
			// A piece that is only classes has no props: its controls choose which of its parts are there, all of them
			const given = [...attempt.picks.flatMap(({ options }) => options.map(([, props]) => props)), ...attempt.toggles.map(({ props }) => props)].flatMap(Object.keys);
			expect([...new Set(given)].sort()).toEqual([...attempt.parts!].sort());
			return;
		}
		const says = [...attempt.picks, ...attempt.toggles].flatMap(({ prop }) => prop.split(', '));
		expect(controlProblems(sourceOf(`../../components/${name}/${name}.svelte`), sourceOf(`../../components/${name}/README.md`), says, UNCONTROLLED[name])).toEqual([]);
	});

	it.each(all)('uses only props that the published component has, with their types, in $file', ({ file, attempt }) => {
		const codes = [...new Set(choices(attempt).map((chosen) => codeOf(sourceOf(file), propsOf(attempt, chosen), attempt.names, 'Example.svelte', attempt.parts, attempt.types).svelte))];
		expect(codeErrors(codes).flat()).toEqual([]);
	});

	it('writes a function of the product as its file does, however the published one is written', () => {
		expect(codeOf(sourceOf('./manual/docs/field/try-field.svelte'), { label: 'Uno', count: written('(n, max) => `${n} de ${max}`', (e) => `${e}`) }, {}, 'Field.svelte').svelte).toContain('count={(n, max) => `${n} de ${max}`}');
	});

	it.each(all)('declares nothing that it does not use, in $file', ({ file, attempt }) => {
		for (const chosen of choices(attempt)) {
			const { svelte } = codeOf(sourceOf(file), propsOf(attempt, chosen), attempt.names, 'Example.svelte', attempt.parts, attempt.types);
			const said = svelte.replace(/[\w:-]+=(?=["{])/g, ' ');
			for (const [, name] of svelte.matchAll(/^ {2}(?:let|const) (\w+)\b/gm)) expect(said.match(new RegExp(`\\b${name}\\b`, 'g'))!.length, `${name}: ${JSON.stringify(chosen)}`).toBeGreaterThan(1);
		}
	});

	it('says a number as a product does, with no name of the example', () => {
		const code = (page: string, on: string[], pick: Record<string, string>) => {
			const attempt = attempts[`./manual/docs/${page}/try-${page}.ts`];
			const start = fresh(attempt);
			return codeOf(sourceOf(`./manual/docs/${page}/try-${page}.svelte`), propsOf(attempt, { pick: { ...start.pick, ...pick }, on: { ...start.on, ...Object.fromEntries(on.map((one) => [one, true])) } }), attempt.names, 'Example.svelte').svelte;
		};
		expect(code('field', [], { Tipo: 'Número', 'Al abrir': 'Con algo escrito' })).toMatch(/let value = \$state<number \| null>\(12500\);\n<\/script>[^]* bind:value\b(?!=)/);
		const range = code('range-field', ['Con «Quitar»'], { Tipo: 'Cantidad' });
		expect(range).toMatch(/let start = \$state<number \| null>\(2\);\n {2}let end = \$state<number \| null>\(8\);\n<\/script>/);
		expect(range).toMatch(/id="period">Personas por grupo<[^]*aria-label="Quitar Personas por grupo"[^]*\bbind:start\b(?!=)\s+bind:end\b(?!=)/);
		expect(range).not.toMatch(/apart|least|most/);
	});

	it('names an icon once and writes only what the example uses', () => {
		const attempt = attempts['./manual/docs/select/try-select.ts'];
		const { svelte } = codeOf(sourceOf('./manual/docs/select/try-select.svelte'), propsOf(attempt, fresh(attempt)), attempt.names, 'Select.svelte');
		expect(svelte.match(/const BELL = 'M/g)).toHaveLength(1);
		expect(svelte).toContain('icon={BELL}');
		expect(svelte).not.toMatch(/MAIL|\$props|props\}/);
		expect(svelte).toContain("let value = $state<string | null>(null);");
	});
});

describe('the controls of an example', () => {
	const of = (path: string, pick: Record<string, string> = {}, on: Record<string, boolean> = {}) => {
		const attempt = attempts[`./manual/docs/${path}.ts`];
		const start = fresh(attempt);
		const chosen = { pick: { ...start.pick, ...pick }, on: { ...start.on, ...on } };
		return { props: propsOf(attempt, chosen), now: settled(attempt, chosen) };
	};

	it('are off where they would change nothing, and on where they do', () => {
		expect(of('range-field/try-range-field', { Tipo: 'Cantidad', 'Al abrir': 'El fin fuera de los límites' }, { 'Con límites': true }).now.pick['Al abrir']).toBe('Bien');
		expect(of('inputs/try-code-input', { Respuesta: 'Error' }, { 'Con texto aparte': true }).props.help).toBe('Solo letras y números.');
		expect(of('file-upload/try-file-upload', { Para: 'Una foto' }, { Varios: true, 'Se encuadra': true }).props).not.toMatchObject({ multiple: true });
		expect(of('file-upload/try-file-upload', { Para: 'Una foto' }, { 'Se encuadra': true }).props.crop).toBeUndefined();
		expect(of('file-upload/try-file-upload', { Estado: 'No se acepta' }, { 'Solo un botón': true }).now.pick.Estado).toBe('Vacío');
		const both = { 'Otra respuesta al copiar': true, 'Otra respuesta si no pudo': true };
		expect(Object.keys(of('copy-button/try-copy-button', {}, both).props)).toEqual(['value', 'copiedLabel', 'label']);
		expect(Object.keys(of('copy-button/try-copy-button', { 'Texto que copia': 'Vacío' }, both).props)).toEqual(['value', 'errorLabel', 'label']);
	});

	it('leave no text that is not true', () => {
		const words = (on: boolean) => { const { hint, error } = of('file-upload/try-file-upload', { Estado: 'No se acepta' }, { 'Con un peso máximo': on }).props; return `${hint} ${error}`; };
		expect([words(true).match(/5 MB/g)?.length, words(false).includes('MB')]).toEqual([2, false]);
		const { invalidText } = of('time-picker/try-time-picker', {}, { 'Tu aviso de una hora que no va': true }).props;
		expect(new Set(['format', 'step', 'min'].map(invalidText)).size).toBe(3);
	});

	it('leave what a person wrote in the piece when they change something else', () => {
		const rows = (on: Record<string, boolean>) => of('inputs/try-editable-list', {}, on).props;
		const before = steady({}, rows({}));
		const headers = steady(before, rows({ Encabezados: false }));
		expect(headers.rows).toBe(before.rows);
		expect(headers.headers).toBeUndefined();
		expect(steady(headers, rows({ 'Con monto': true })).rows).not.toBe(before.rows);
	});
});

describe('the code of a piece with something inside', () => {
	const code = (page: string, props: Record<string, unknown>) => codeOf(sourceOf(`./manual/docs/${page}/try-${page}.svelte`), props, {}, 'Example.svelte').svelte;

	it('closes its tag after what is inside, and leaves no line for props that it does not declare', () => {
		expect(code('icon-button', { variant: 'text', danger: true })).toMatch(/<script>\n {2}import IconButton from '[^']+';\n<\/script>\n\n<IconButton label="Compartir" variant="text" danger>\n {2}<svg [^\n]+<\/svg>\n<\/IconButton>/);
	});

	it('keeps what it does declare as the state of the example, and breaks a long tag in lines', () => {
		const long = 'Lo ven al instante todas las personas que tienen el enlace de esta página';
		expect(code('tooltip', { text: long, disabled: true })).toMatch(new RegExp(`let disabled = \\$state(<boolean>)?\\(true\\);[^]*<Tooltip\\n {2}text="${long}"\\n>\\n {2}<Button variant="secondary" \\{disabled\\}>`));
	});
});

describe('the code of a piece whose content is chosen', () => {
	const { attempt } = { attempt: attempts['./manual/docs/popover/try-popover.ts'] };
	const code = (props: Record<string, unknown>) => codeOf(sourceOf('./manual/docs/popover/try-popover.svelte'), props, {}, 'Popover.svelte', attempt.parts).svelte;

	it('has only what is chosen, with no trace of the rest', () => {
		expect(code({ inside: 'text', label: 'Más información' })).toBe(`<script>
  import Popover from '@deducoder/telar/components/Popover.svelte';

  let open = $state(false);
</script>

<Popover label="Más información" bind:open>
  {#snippet trigger()}Más información{/snippet}
  <p>El total incluye el envío. Se cobra al confirmar.</p>
</Popover>`);
	});

	it('has the zones that are on, each one with the words of what is inside', () => {
		const both = code({ inside: 'field', label: 'Cambiar nombre', head: true, foot: true });
		expect(both).toMatch(/<Popover label="Cambiar nombre" bind:open>\n {2}\{#snippet header\(\)\}\n {4}<h3>Cambiar nombre<\/h3>\n[^]*\{#snippet footer\(\)\}[^]*>Guardar<\/button>/);
		expect(both).not.toMatch(/#if|:else|undefined|Switch|stock|inside/);
	});
});

describe('the title of the code of a chip', () => {
	const example = (name: string, pick: Record<string, string> = {}) => {
		const attempt = attempts[`./manual/docs/chip/${name}.ts`];
		const start = fresh(attempt);
		return codeOf(sourceOf(`./manual/docs/chip/${name}.svelte`), propsOf(attempt, { ...start, pick: { ...start.pick, ...pick } }), attempt.names, 'Chip.svelte', attempt.parts, attempt.types);
	};

	it('names Chip or ChipGroup, not what is inside', () => {
		const avatar = example('try-chip', { 'Al inicio': 'Un Avatar' });
		expect(avatar.svelte).toContain('<Avatar ');
		expect(avatar.kind).toBe('Componente Chip');
		const removed = example('try-chip', { 'Al inicio': 'Un Avatar', 'Para qué': 'Se quita' });
		expect(removed.svelte).toContain('Volver a ponerlo');
		expect(removed.kind).toBe('Componente Chip');
		expect(example('try-chip-group').kind).toBe('Componente ChipGroup');
	});
});

describe('the code of a piece that opens over the page', () => {
	const file = './manual/docs/sheets/try-sheet.svelte';
	const { attempt } = { attempt: attempts['./manual/docs/sheets/try-sheet.ts'] };
	const code = (props: Record<string, unknown>) => codeOf(sourceOf(file), props, {}, 'Sheet.svelte', attempt.parts);

	it('is the one of that piece, and leaves no empty line for what is not there', () => {
		const { svelte, kind } = code(propsOf(attempt, fresh(attempt)));
		expect(kind).toBe('Componente Sheet');
		expect(svelte.split('</script>\n\n')[1]).toBe(`<Button variant="secondary" onclick={() => (open = true)}>Editar elemento</Button>
<Sheet title="Editar elemento" closeLabel="Cerrar" bind:open>
  {#snippet footer()}
    <Button block onclick={() => (open = false)}>Guardar</Button>
  {/snippet}
  <Field label="Nombre" bind:value={name} />
</Sheet>`);
	});
});

describe('the code of a piece that is only classes', () => {
	const attempt = attempts['./manual/docs/locked-row/try-locked-row.ts'];
	const code = (props: Record<string, unknown>) => codeOf(sourceOf('./manual/docs/locked-row/try-locked-row.svelte'), props, {}, 'LockedRow.svelte', attempt.parts);

	it('is its markup alone, with only the parts that are there', () => {
		const { svelte, kind } = code({ begins: 'lock' });
		expect(kind).toBe('Solo clases');
		expect(svelte.replace(/ d="[^"]+"/g, '')).toBe(`<a class="t-row t-row--locked" href="#plan">
  <i class="t-lock"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path /></svg></i>
  <span>Solicitudes con Plus</span>
  <svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path /></svg>
</a>`);
		expect(code({ begins: 'icon', detail: true }).svelte).toMatch(/t-icircle[^]*Tu tarjeta<small>Muéstrala/);
	});
});

describe('the code of an example that is drawn in two ways', () => {
	const source = "<script lang=\"ts\">\n\timport Avatar from '../../../../../components/Avatar/Avatar.svelte';\n\n\tlet { ...props }: { [prop: string]: any } = $props();\n</script>\n\n{#if props.decorative}\n\t<p>\n\t\t<Avatar {...props} />\n\t\t{props.name}\n\t</p>\n{:else}\n\t<Avatar {...props} />\n{/if}\n";
	const code = (props: Record<string, unknown>) => codeOf(source, props, {}, 'Avatar.svelte').svelte.split('</script>\n\n')[1];

	it('has only the way it is drawn now, with the values where the example reads them', () => {
		expect(code({ name: 'Uno Dos' })).toBe('<Avatar name="Uno Dos" />');
		expect(code({ name: 'Uno Dos', decorative: true })).toBe('<p>\n  <Avatar name="Uno Dos" decorative />\n  Uno Dos\n</p>');
	});
});

describe('the code of an example that gives something to a piece inside', () => {
	const source = "<script lang=\"ts\">\n\timport List from '../../../../../components/List/List.svelte';\n\timport ListItem from '../../../../../components/ListItem/ListItem.svelte';\n\n\tlet { detail, off, ...props }: { detail?: string; off?: boolean; [prop: string]: any } = $props();\n</script>\n\n<List {...props}>\n\t<ListItem label=\"Uno\" detail={detail} href=\"#uno\" disabled={off} />\n</List>\n";
	const code = (props: Record<string, unknown>) => codeOf(source, props, {}, 'List.svelte').svelte;

	it('writes it where it goes when a control gives it, and leaves no trace of it when it does not', () => {
		expect(code({ label: 'Cosas', detail: 'Dos', off: true }).split('</script>\n\n')[1]).toBe('<List label="Cosas">\n  <ListItem label="Uno" detail="Dos" href="#uno" disabled />\n</List>');
		expect(code({ label: 'Cosas' }).split('</script>\n\n')[1]).toBe('<List label="Cosas">\n  <ListItem label="Uno" href="#uno" />\n</List>');
		for (const props of [{ label: 'Cosas' }, { label: 'Cosas', detail: 'Dos' }]) expect(code(props)).not.toMatch(/\$state|undefined/);
	});
});

describe('the code of an example that is drawn in more than two ways', () => {
	const source = "<script lang=\"ts\">\n\timport Chip from '../../../../../components/Chip/Chip.svelte';\n\n\tlet { kind = 'one', begins = '', ...props }: { kind?: string; begins?: string; [prop: string]: any } = $props();\n\tlet there = $state(true);\n</script>\n\n{#if kind === 'two'}\n\t{#if there}\n\t\t{#if begins}\n\t\t\t<Chip {...props}>\n\t\t\t\t{#if begins === 'a'}\n\t\t\t\t\t<i>A</i>\n\t\t\t\t{:else}\n\t\t\t\t\t<i title={props.label}>B {props.label}</i>\n\t\t\t\t{/if}\n\t\t\t</Chip>\n\t\t{:else}\n\t\t\t<Chip {...props} />\n\t\t{/if}\n\t{:else}\n\t\t<p>Nada</p>\n\t{/if}\n{:else}\n\t<Chip {...props} />\n{/if}\n";
	const code = (props: Record<string, unknown>) => codeOf(source, props, {}, 'Chip.svelte').svelte;

	it('has only the one that the controls chose, and keeps what the example decides by itself', () => {
		expect(code({ label: 'Uno' })).toBe("<script>\n  import Chip from '@deducoder/telar/components/Chip.svelte';\n</script>\n\n<Chip label=\"Uno\" />");
		expect(code({ kind: 'two', label: 'Uno' }).split('</script>\n\n')[1]).toBe('{#if there}\n  <Chip label="Uno" />\n{:else}\n  <p>Nada</p>\n{/if}');
		expect(code({ kind: 'two', begins: 'b', label: 'Uno' })).toMatch(/let there = \$state\(true\);\n<\/script>\n\n\{#if there\}\n {2}<Chip label="Uno">\n {4}<i title="Uno">B Uno<\/i>\n {2}<\/Chip>\n\{:else\}/);
	});
});

describe('the code of the examples that go with one that a person tries', () => {
	const pages = [...new Set(all.map(({ file }) => file.replace(/[^/]+$/, '')))];
	const examples = Object.keys(drawings).filter((file) => pages.some((page) => file.startsWith(page)) && !all.some((one) => one.file === file));

	it('compiles in a product and uses only props that exist', () => {
		expect(examples.length).toBeGreaterThan(0);
		const codes = examples.map((file) => exampleOfDemo(sourceOf(file), file).svelte);
		for (const code of codes) expect(() => compile(code, { generate: 'client' })).not.toThrow();
		expect(Object.fromEntries(codeErrors(codes).map((found, at) => [examples[at], found]).filter(([, found]) => found.length))).toEqual({});
	});

	it('would not pass with a prop that does not exist or a value of another type', () => {
		const code = (attributes: string) => `<script>\n  import Select from '@deducoder/telar/components/Select.svelte';\n</script>\n\n<Select label="Uno" options={[]} ${attributes} />`;
		const fields = (name: string) => `{#snippet card()}Uno{/snippet}\n\n<Choice label="Uno" options={[{ value: 'a', label: 'A', fields: ${name} }]} />`;
		expect(codeErrors([fields('card'), fields('other')]).map((found) => found.length > 0)).toEqual([false, true]);
		const taken = (type: string) => `<script lang="ts">\n  import Select from '@deducoder/telar/components/Select.svelte';\n</script>\n\n{#snippet row(name: ${type})}<Select label={name} options={[]} />{/snippet}\n{@render row('Uno')}`;
		expect(codeErrors([taken('string'), taken('number')]).map((found) => found.length > 0)).toEqual([false, true]);
		expect(codeErrors([code(''), code('sise="big"'), code('compact="yes"')]).map((found) => found.length > 0)).toEqual([false, true, true]);
	});
});

describe('the controls a component asks for', () => {
	const component = (props: string, takes: string) => `<script lang="ts">\n\tinterface Props extends Omit<HTMLAttributes<HTMLElement>, 'class'> {${props}}\n\tlet { ${takes} }: Props = $props();\n</script>`;
	const readme = (rows: string) => `# Probe\n\n## Props\n\n| Prop | Type | Default | Description |\n|---|---|---|---|\n${rows}\n## Tests\n`;
	const one = component(' one?: string; ', 'one, ...rest');
	const none = component('', '...rest');

	it('are one for each prop of its README when its source declares props', () => {
		expect(controlProblems(one, readme('| `one` | `string` | | what |\n'), ['one'])).toEqual([]);
		expect(controlProblems(one, readme('| `one` | `string` | | what |\n'), [])).toEqual(['no control for `one`']);
		expect(controlProblems(one, '# Probe\n\n## Tests\n', [])).toEqual(['its README has no table of its props']);
		expect(controlProblems(one, readme(''), [])).toEqual(['its README has no table of its props']);
	});

	it('are none, with no table, when its source declares no props', () => {
		expect(controlProblems(none, '# Probe\n\n## Tests\n', [])).toEqual([]);
		expect(controlProblems(none, readme(''), [])).toEqual(['it declares no props and its README has a Props section']);
		expect(controlProblems(none, '# Probe\n', ['one'])).toEqual(['it declares no props and has a control for `one`']);
	});

	it('does not take for a component with no props one that says them in another way', () => {
		for (const source of ['<script lang="ts">\n\tlet { one }: { one?: string } = $props();\n</script>', component('', 'one, ...rest')]) {
			expect(controlProblems(source, '# Probe\n', [])).toEqual(['its README has no table of its props']);
		}
	});

	it('write in one tag the code of a component that has nothing to choose', () => {
		const source = "<script lang=\"ts\">\n\timport Divider from '../../../../../components/Divider/Divider.svelte';\n\n\tlet { ...props }: { [prop: string]: any } = $props();\n</script>\n\n<p>Uno</p>\n<Divider {...props} />\n<p>Dos</p>\n";
		expect(codeOf(source, {}, {}, 'Divider.svelte').svelte).toBe("<script>\n  import Divider from '@deducoder/telar/components/Divider.svelte';\n</script>\n\n<p>Uno</p>\n<Divider />\n<p>Dos</p>");
	});
});
