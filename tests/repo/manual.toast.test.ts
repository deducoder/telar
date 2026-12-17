import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/toast';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/toast/${id}.svelte`, import.meta.url)), 'utf8');
const all = [...docs.sections.flatMap((one) => one.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : []))), ...docs.rules].join('\n');

describe('the Toast page of the manual says a toast only confirms', () => {
	it('says it has no action, lasts 4 s always and points what is removed to its place', () => {
		expect(docs.rules[0]).toMatch(/Un toast solo confirma lo que la persona acaba de hacer/);
		expect(docs.rules).toContain('Un toast no lleva acción y dura 4 s siempre. Lo que se quita de una lista se deshace en su lugar, con <code>RemovedPlace</code>; lo que solo cambia se regresa con su mismo control.');
		expect(all).toMatch(/Caben unas 30 letras a 328 de ancho/);
		expect(all).not.toMatch(/Deshacer|6 s|seis|20 letras/);
	});

	it('shows the three tones, without a button, in the theme in use, as every example of the manual', () => {
		const code = example('toast');
		for (const tone of ['ok', 'info', 'error']) expect(code).toContain(`class="t-notice t-toast t-notice--${tone}"`);
		expect(code).not.toMatch(/<button|data-theme/);
		expect(all).toMatch(/en claro y en oscuro/);
	});
});

describe('the rest of the manual', () => {
	it('never gives a toast an action or another time: what is removed is undone in its place', () => {
		const folder = fileURLToPath(new URL('./playground/manual/docs/', import.meta.url));
		const said = readdirSync(folder)
			.filter((name) => name.endsWith('.ts'))
			.flatMap((name) => (readFileSync(folder + name, 'utf8').match(/"[^"]*"/g) ?? []).filter((text) => /toast/i.test(text) && /Deshacer|\b6 s\b|seis segundos/.test(text)).map((text) => `${name}: ${text}`));
		expect(said).toEqual([]);
	});
});
