import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/toast';
import { rule, said } from './written';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/toast/${id}.svelte`, import.meta.url)), 'utf8');
const all = [...docs.sections.flatMap((one) => said(one.blocks)), ...docs.rules].join('\n');

describe('the Toast page of the manual says a toast only confirms', () => {
	it('says it has no action, lasts 4 s always and points what is removed to its place', () => {
		expect(docs.rules[0]).toMatch(/Un toast solo confirma lo que la persona acaba de hacer/);
		expect(docs.rules.map(rule)).toContain('Un toast no lleva acción y dura 4 s siempre. Lo que se quita de una lista se deshace en su lugar, con <code>RemovedPlace</code>; lo que solo cambia se regresa con su mismo control.');
		expect(all).toMatch(/Caben unas 30 letras a 328 de ancho/);
		expect(all).not.toMatch(/Deshacer|6 s|seis|20 letras/);
	});

	it('shows the four tones, without a button in the toast, in the theme in use, as every example of the manual', () => {
		const block = docs.sections.find((one) => one.id === 'states')!.blocks.find((one) => one.type === 'states')!;
		expect(block.states).toHaveLength(4);
		for (const tone of ['success', 'info', 'warning', 'danger']) {
			const code = example(`state-${tone}`);
			expect(code).toContain(`tone: '${tone}'`);
			expect(code).toMatch(/import Toast from '[./]+components\/Toast\/Toast.svelte'/);
			expect(code).not.toMatch(/data-theme/);
		}
		expect(all).toMatch(/en claro y en oscuro/);
	});
});

describe('the Toast page of the manual shows how a toast moves', () => {
	it('lets a toast of each tone arrive, leave by itself and be swiped, with the real component', () => {
		const code = example('motion');
		expect(docs.sections.find((one) => one.id === 'motion')?.blocks).toContainEqual({ type: 'demo', id: 'motion', piece: 'Toast' });
		expect(code).toMatch(/import Toast from '[./]+components\/Toast\/Toast.svelte'/);
		for (const text of ['Guardado', 'Copiado', 'Guardado sin foto', 'Sin conexión']) expect(code).toContain(text);
		for (const tone of ['success', 'info', 'warning', 'danger']) expect(code).toContain(`tone: '${tone}'`);
		expect(code).not.toMatch(/data-theme/);
	});

	it('says it is born from its icon and folds back into it, with the times of each step', () => {
		const motion = said(docs.sections.find((one) => one.id === 'motion')!.blocks).join('\n');
		expect(motion).toMatch(/crece a su tamaño sin rebote, y nada del toast se escala/);
		expect(motion).toMatch(/La píldora se abre a su ancho, tras --motion-stagger \| --motion-base, ease-out\nEl texto llega cuando ya está abierta \| --motion-fast/);
		expect(motion).toMatch(/el texto se va \| --motion-stagger\nLa píldora se cierra en su círculo \| --motion-fast, ease-in\nEl círculo se desvanece \| --motion-fast, ease-in/);
		expect(motion).toMatch(/siempre empieza siendo un círculo/);
		expect(motion).toMatch(/nada alrededor se mueve/);
		expect(all).toMatch(/La mitad de lo que sube el dedo/);
		expect(all).toMatch(/Mientras sube no se encoge, ni su texto: solo se aclara/);
		expect(all).toMatch(/50 % cuando el dedo ha subido 96/);
		expect(all).toMatch(/Se desvanece mientras sube 8 más, acelerando \(--motion-base, ease-in\)/);
		expect(all).toMatch(/su color, sin rebote \(--motion-fast, ease-out\)/);
		expect(all).not.toMatch(/encogiéndose|60 %/);
		expect(all).toMatch(/Con movimiento reducido solo aparece y se desvanece \(120\)/);
		expect(all).not.toMatch(/sigue subiendo y se desvanece con la salida/);
	});
});

describe('the rest of the manual', () => {
	it('never gives a toast an action or another time: what is removed is undone in its place', () => {
		const folder = fileURLToPath(new URL('./manual/docs/', import.meta.url));
		const said = readdirSync(folder)
			.filter((name) => name.endsWith('.ts'))
			.flatMap((name) => (readFileSync(folder + name, 'utf8').match(/"[^"]*"/g) ?? []).filter((text) => /toast/i.test(text) && /Deshacer|\b6 s\b|seis segundos/.test(text)).map((text) => `${name}: ${text}`));
		expect(said).toEqual([]);
	});
});
