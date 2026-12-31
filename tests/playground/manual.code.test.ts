// @vitest-environment jsdom
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { exampleOf, htmlOf } from './manual/code';

const dir = join(import.meta.dirname, 'pieces');
const read = (name: string) => readFileSync(join(dir, `${name}.svelte`), 'utf8');

describe('the Svelte of an example is read from the file of its piece', () => {
	it('is the markup of the state, as written, when it uses no component and declares nothing', () => {
		const example = exampleOf(read('Switch'), 'On')!;
		expect(example.svelte).toBe('<input type="checkbox" role="switch" class="t-switch" aria-label="On" checked />');
		expect(example).toMatchObject({ file: 'On.svelte', kind: 'Solo clases', scripted: false });
	});

	it('indents a state of several lines the way a product writes it', () => {
		expect(exampleOf(read('Switch'), 'In a row')!.svelte).toBe(
			['<div class="t-group">', '  <label class="t-line">', '    <span>Recibir solicitudes<small>Si las pausas, nadie puede enviar nuevas.</small></span>', '    <input type="checkbox" role="switch" class="t-switch" checked />', '  </label>', '</div>'].join('\n')
		);
	});

	it('imports a component by the path a product uses, and names what the example is', () => {
		const example = exampleOf(read('OptionGroup'), 'Segmented')!;
		expect(example.svelte.startsWith("<script>\n  import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';\n</script>\n\n<OptionGroup kind=\"segmented\"")).toBe(true);
		expect(example).toMatchObject({ file: 'Segmented.svelte', kind: 'Componente OptionGroup', scripted: true });
		expect(example.svelte).not.toContain('..');
		expect(example.svelte).not.toContain('State');
	});

	it('keeps what it takes from Svelte, and nothing that it does not use', () => {
		const source = (names: string) => `<script lang="ts">\n\timport { ${names} } from 'svelte';\n\timport Thing from '../../../../components/Thing/Thing.svelte';\n\tasync function go() {\n\t\tawait tick();\n\t}\n</script>\n\n<State name="One"><Thing onclick={go} /></State>\n<State name="Two"><Thing /></State>`;
		const start = "<script>\n  import { tick } from 'svelte';\n  import Thing from '@deducoder/telar/components/Thing.svelte';\n";
		for (const names of ['tick', 'tick, untrack', 'type Snippet, tick']) expect(exampleOf(source(names), 'One')!.svelte.startsWith(start), names).toBe(true);
		expect(exampleOf(source('tick'), 'Two')!.svelte).not.toContain("'svelte'");
	});

	it('takes the lines of the script that the markup uses, and the ones those use, and no others', () => {
		const source = [
			'<script lang="ts">',
			"\timport State from '../State.svelte';",
			"\timport Thing from '../../../../components/Thing/Thing.svelte';",
			"\timport Other from '../../../../components/Other/Other.svelte';",
			"\tconst base = 'a';",
			'\tconst full = `${base}b`;',
			'\tlet on = $state(false);',
			'\tlet unused = $state(0);',
			'\tlet { mode = \'light\' }: { mode?: string } = $props();',
			'</script>',
			'',
			'<State name="One"><Thing label={full} bind:checked={on} /></State>',
			'<State name="Two"><p>Hola</p></State>'
		].join('\n');
		expect(exampleOf(source, 'One')!.svelte).toBe(
			["<script>", "  import Thing from '@deducoder/telar/components/Thing.svelte';", '', "  const base = 'a';", '  const full = `${base}b`;', '  let on = $state(false);', '</script>', '', '<Thing label={full} bind:checked={on} />'].join('\n')
		);
		expect(exampleOf(source, 'Two')!.svelte).toBe('<p>Hola</p>');
		expect(exampleOf(source, 'Missing')).toBeUndefined();
	});

	it('writes TypeScript in the script only when the lines use types', () => {
		const source = ['<script lang="ts">', "\timport Thing from '../../../../components/Thing/Thing.svelte';", '\tlet node = $state<HTMLElement>();', '</script>', '<State name="A"><Thing bind:this={node} /></State>'].join('\n');
		expect(exampleOf(source, 'A')!.svelte.startsWith('<script lang="ts">')).toBe(true);
		// Also when the only type is the one of an event or of a file
		for (const type of ['SubmitEvent', 'File']) {
			const typed = `<script lang="ts">\n\tfunction take(one: ${type}) {}\n</script>\n<State name="A"><form onsubmit={take}></form></State>`;
			expect(exampleOf(typed, 'A')!.svelte.startsWith('<script lang="ts">'), type).toBe(true);
		}
	});

	it('names the file after the state', () => {
		const source = '<script lang="ts">\n</script>\n<State name="Off focus"><p /></State><State name="In a row"><p /></State><State name="Card with stamps"><p /></State>';
		expect(['Off focus', 'In a row', 'Card with stamps'].map((state) => exampleOf(source, state)!.file)).toEqual(['OffFocus.svelte', 'InARow.svelte', 'CardWithStamps.svelte']);
	});

	it('finds the example of every state of every piece of the playground, with nothing of the playground in it', () => {
		const files = readdirSync(dir).filter((file) => file.endsWith('.svelte'));
		expect(files.length).toBeGreaterThan(60);
		for (const file of files) {
			const source = read(file.replace('.svelte', ''));
			const states = [...source.matchAll(/<State name="([^"]+)"/g)].map((match) => match[1]);
			expect(states.length, file).toBeGreaterThan(0);
			for (const state of states) {
				const example = exampleOf(source, state);
				expect(example?.svelte.trim(), `${file} · ${state}`).toBeTruthy();
				expect(example!.svelte, `${file} · ${state}`).not.toMatch(/\.\.\/|<State|State\.svelte/);
				for (const line of example!.svelte.split('\n')) if (line.startsWith('  import ')) expect(line, `${file} · ${state}`).toMatch(/^  import \w+(, \{ type \w+ \})? from '@deducoder\/telar\/components\/\w+\.svelte';$/);
			}
		}
	});
});

describe('the HTML of an example is what it draws', () => {
	const html = (markup: string) => {
		const host = document.createElement('div');
		host.innerHTML = markup;
		return htmlOf(host);
	};

	it('indents the elements and leaves out the comments, the classes Svelte adds and the empty class', () => {
		expect(html('<!----><div class="t-seg svelte-abc123" role="group"><button type="button" aria-pressed="true" class="svelte-abc123">Día</button><button type="button" disabled="">Mes</button></div>')).toBe(
			['<div class="t-seg" role="group">', '  <button type="button" aria-pressed="true">Día</button>', '  <button type="button" disabled>Mes</button>', '</div>'].join('\n')
		);
	});

	it('writes a void element with no closing tag, and keeps the text that sits next to an element in its line', () => {
		expect(html('<label class="t-line"><span>Avisos<small>On</small></span><input type="checkbox"></label>')).toBe(['<label class="t-line">', '  <span>Avisos<small>On</small></span>', '  <input type="checkbox">', '</label>'].join('\n'));
	});
});
