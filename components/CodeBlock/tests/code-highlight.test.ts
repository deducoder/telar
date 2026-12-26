import { describe, expect, it } from 'vitest';
import { highlight, type Kind } from '../code-highlight';

/** The tokens of a line as `kind:text`, with `_` for text that has no color. */
const line = (code: string, index = 0) => highlight(code)[index].map(({ kind, text }) => `${kind ?? '_'}:${text}`);

describe('highlight', () => {
	it('gives one list of tokens per line and loses no character', () => {
		const code = ['<script>', '  import Switch from \'@deducoder/telar/components/Switch.svelte\';', '', '  let on = $state(false);', '</script>', '', '<!-- Un switch -->', '<Switch bind:checked={on} label="Avisos" />', '{#if on}<p>{on ? \'Sí\' : "No"}</p>{/if}'].join('\n');
		const lines = highlight(code);
		expect(lines).toHaveLength(code.split('\n').length);
		expect(lines.map((tokens) => tokens.map(({ text }) => text).join('')).join('\n')).toBe(code);
	});

	it('paints the tag brackets as signs and the name of a tag or a component with the tag color', () => {
		expect(line('<script>')).toEqual(['p:<', 't:script', 'p:>']);
		expect(line('</script>')).toEqual(['p:</', 't:script', 'p:>']);
		expect(line('<OptionGroup')).toEqual(['p:<', 't:OptionGroup']);
		expect(line('<input />')).toEqual(['p:<', 't:input', '_: ', 'p:/>']);
	});

	it('paints the keywords, the strings and the signs of a script', () => {
		expect(line("<script>\n  import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';", 1)).toEqual(['_:  ', 'kw:import', '_: OptionGroup ', 'kw:from', '_: ', "str:'@deducoder/telar/components/OptionGroup.svelte'", 'pun:;']);
		expect(line("<script>\n  let vista = $state('dia');", 1)).toEqual(['_:  ', 'kw:let', '_: vista ', 'pun:=', '_: ', 'kw:$state', 'pun:(', "str:'dia'", 'pun:)', 'pun:;']);
	});

	it('reads the script of a Svelte file as code and what comes after it as markup', () => {
		const lines = highlight('<script lang="ts">\n  const total = 3;\n</script>\n<p class="a">total</p>');
		expect(lines[0].map((token) => token.kind)).toEqual(['p', 't', undefined, 'attr', 'pun', 'str', 'p']);
		expect(lines[1][1]).toEqual({ kind: 'kw', text: 'const' });
		expect(lines[3].map((token) => token.text)).toEqual(['<', 'p', ' ', 'class', '=', '"a"', '>', 'total', '</', 'p', '>']);
	});

	it('paints the attributes, their equal sign, their string and the braces of a value', () => {
		expect(line('<A\n  label="Vista"', 1)).toEqual(['_:  ', 'attr:label', 'pun:=', 'str:"Vista"']);
		expect(line('<A\n  bind:value={vista}', 1)).toEqual(['_:  ', 'attr:bind:value', 'pun:=', 'pun:{', '_:vista', 'pun:}']);
		expect(line('<Tabs options={[{ id: 1 }]} />')).toEqual(['p:<', 't:Tabs', '_: ', 'attr:options', 'pun:=', 'pun:{', 'pun:[', 'pun:{', '_: id', 'pun::', '_: 1 ', 'pun:}', 'pun:]', 'pun:}', '_: ', 'p:/>']);
	});

	it('paints a comment of markup in several lines, and one of a script', () => {
		const lines = highlight('<!-- Segmented:\n una a la vez -->\n<script>\n  // nota\n  let a = 1; /* x */\n</script>');
		expect(lines[0]).toEqual([{ kind: 'com', text: '<!-- Segmented:' }]);
		expect(lines[1]).toEqual([{ kind: 'com', text: ' una a la vez -->' }]);
		expect(lines[3]).toEqual([{ text: '  ' }, { kind: 'com', text: '// nota' }]);
		expect(lines[4].find((token) => token.kind === 'com')).toEqual({ kind: 'com', text: '/* x */' });
	});

	it('paints a mustache of the markup like an expression, and the keyword of a block', () => {
		expect(line('<small>{avisos ? \'On\' : "Off"}</small>')).toEqual(['p:<', 't:small', 'p:>', 'pun:{', '_:avisos ', 'pun:?', "_: ", "str:'On'", '_: ', 'pun::', '_: ', 'str:"Off"', 'pun:}', 'p:</', 't:small', 'p:>']);
		expect(line('{#if on}')).toEqual(['pun:{', 'kw:#if', '_: on', 'pun:}']);
		expect(line('{:else}')).toEqual(['pun:{', 'kw::else', 'pun:}']);
		expect(line('{/each}')).toEqual(['pun:{', 'kw:/each', 'pun:}']);
	});

	it('leaves plain text without color and does not break on a string or a comment that never ends', () => {
		expect(line('Hola mundo')).toEqual(['_:Hola mundo']);
		const kinds: Kind[] = ['kw', 't', 'attr', 'str', 'p', 'pun', 'com'];
		for (const code of ['<p class="abierto', "<script>\n  const a = 'sin cerrar", '<!-- sin cerrar', '{#if', '<', '<script>\n  /* abierto', '<style>\n  p { color: red }']) {
			const lines = highlight(code);
			expect(lines.flat().map(({ text }) => text).join(''), code).toBe(code.replace(/\n/g, ''));
			for (const token of lines.flat()) if (token.kind) expect(kinds).toContain(token.kind);
		}
	});

	it('leaves the style of a file as plain text', () => {
		expect(highlight('<style>\n  p { color: red }\n</style>')[1]).toEqual([{ text: '  p { color: red }' }]);
	});
});
