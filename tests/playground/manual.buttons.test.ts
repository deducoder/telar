import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { examplesOf } from './drawn';
import { docs } from './manual/docs/buttons';
import { docs as feedback } from './manual/docs/feedback';
import { docs as navigation } from './manual/docs/navigation';
import { attempt as bottomAction } from './manual/docs/buttons/try-bottom-action';
import { attempt as button } from './manual/docs/buttons/try-button';
import { said } from './written';

const file = (id: string) => fileURLToPath(new URL(`./manual/docs/buttons/${id}.svelte`, import.meta.url));

const section = (id: string) => docs.sections.find((one) => one.id === id);

describe('the Buttons page of the manual says when a button is 48 and when 40', () => {
	it('tells in «Sizes» that the main action of a view is 48 and that inside a card or a section goes the one of 40, touched in 44', () => {
		const text = said(section('sizes')!.blocks).join(' ');
		expect(text).toContain('48 | La acción principal de una vista');
		expect(text).toContain('40 (<code>t-btn--small</code>) | Dentro de una tarjeta o de una sección');
		expect(text).toContain('en el pie de una tarjeta ya mide 40 sin escribir nada');
		expect(text).toContain('se toca en 44');
		expect(text).toContain('Todo el ancho, hasta 432 (<code>t-btn--block</code>) | La acción que cierra un paso');
		// Both are tried at the start of the page
		expect(button.picks.find(({ prop }) => prop === 'small')!.options.map(([name]) => name)).toEqual(['Normal', 'Chico']);
		// And they are smaller with a mouse
		expect(text).toContain('miden 40 y 32');
	});
});

describe('the Buttons page of the manual shows the add button', () => {
	it('draws it under a list and under a group, in a section of its own after the decision pair', () => {
		const ids = docs.sections.map((one) => one.id);
		expect(ids[ids.indexOf('decision-pair') + 1]).toBe('add-button');
		expect(section('add-button')).toMatchObject({ level: 2, title: 'Add button' });
		const demos = section('add-button')!.blocks.flatMap(examplesOf);
		expect(demos).toEqual(['add-under-a-list', 'add-under-a-group']);
		for (const id of demos) expect(readFileSync(file(id), 'utf8')).toContain('<div class="t-add">');
	});

	it('says that it goes centered everywhere and that it is not the primary of the screen', () => {
		const text = JSON.stringify(section('add-button')!.blocks);
		expect(text).toContain('Va centrado en todas partes.');
		expect(text).toContain('No es la primaria de la pantalla');
		expect(text).toContain('Nunca una secundaria a todo el ancho para agregar');
		expect(text).toContain('Nunca el «+» alineado al borde del contenido');
	});
});

describe('the Buttons page of the manual shows the bottom action', () => {
	it('is tried normal, quiet, waiting and disabled over a list, in a section of its own after the text button', () => {
		const ids = docs.sections.filter((one) => one.level === 2).map((one) => one.id);
		expect(ids[ids.indexOf('text-button-placement') + 1]).toBe('bottom-action');
		expect(section('bottom-action')).toMatchObject({ level: 2, title: 'Bottom action', components: ['BottomAction'] });
		expect(section('bottom-action')!.blocks).toContainEqual({ type: 'try', id: 'try-bottom-action', piece: 'BottomAction' });
		expect(bottomAction.screen).toBeGreaterThan(0);
		expect(bottomAction.toggles.flatMap(({ prop }) => prop.split(', '))).toEqual(expect.arrayContaining(['href', 'quiet', 'busy', 'disabled']));
		expect(readFileSync(file('try-bottom-action'), 'utf8')).toContain('class="t-row"');
		// And what each state does, in words
		const text = said(section('bottom-action')!.blocks).join('\n');
		for (const row of ['Normal | Lleva a su destino', 'Quieta | A la mitad y sin sombra, pero responde', 'Esperando | No acepta otro toque', 'Deshabilitada | A la mitad, sin sombra, y no responde']) expect(text).toContain(row);
		// The list that passes under it with the fade and the same list at its end, with the fade off (TELAR-354)
		expect(section('bottom-action')!.blocks.flatMap(examplesOf)).toEqual(['bottom-action-scroll', 'bottom-action-end']);
	});

	it('says that it is the one primary of the screen, never 16 from the bottom and never on a band to the edge', () => {
		const text = JSON.stringify(section('bottom-action')!.blocks);
		expect(text).toContain('Es la única primaria de la pantalla');
		expect(text).toContain('Nunca a 16 del fondo');
		expect(text).toContain('Nunca sobre una franja que llega al borde');
		expect(docs.which!.rows.some((row) => row[1].includes('Bottom action'))).toBe(true);
	});
});

describe('the Buttons page of the manual says create lives in the header', () => {
	it('shows nothing of the floating button, neither in its texts, in the code of its examples nor in Navigation', () => {
		const demos = docs.sections.flatMap((one) => one.blocks).flatMap(examplesOf);
		const sources = [JSON.stringify(docs), JSON.stringify(navigation), ...demos.map((id) => readFileSync(file(id), 'utf8'))];
		for (const source of sources) expect(source).not.toMatch(/\bFab\b|\bFAB\b|t-fab|[Ff]loating action|[Aa]cción flotante/);
	});

	it('gives the header as what to use to create, and never a button that floats over the list', () => {
		const create = docs.which!.rows.find((row) => row[0].startsWith('Crear'))!;
		expect(create[1]).toContain('cabecera');
		expect(create[2]).toBe('Un botón que flota sobre la lista');
		expect(docs.rules).toContain('<b>Crear nunca flota sobre la lista.</b> Va en la cabecera de la pestaña.');
	});
});

describe('the manual after the floating button was removed', () => {
	it('names it in no page, example or gallery of its own: only the changelog it draws still tells of it', () => {
		const named: string[] = [];
		for (const folder of ['manual', 'pieces']) {
			const dir = fileURLToPath(new URL(`./${folder}/`, import.meta.url));
			for (const entry of readdirSync(dir, { recursive: true, withFileTypes: true })) {
				if (!entry.isFile()) continue;
				const path = join(entry.parentPath, entry.name);
				if (/\bFab\b|\bFAB\b|\bfab\b|t-fab|[Ff]loating action|[Aa]cción flotante/.test(readFileSync(path, 'utf8'))) named.push(path.slice(dir.length));
			}
		}
		expect(named).toEqual([]);
	});
});

describe('the Buttons page of the manual says when a text button lines up with its text and when it is centered', () => {
	it('has a section «Text button placement» right after «Sizes»', () => {
		const ids = docs.sections.map((one) => one.id);
		expect(ids[ids.indexOf('sizes') + 1]).toBe('text-button-placement');
		expect(section('text-button-placement')).toMatchObject({ level: 2, title: 'Text button placement' });
	});

	it('says that it lines up when it acts on the block above it and is centered when it stands alone at the end', () => {
		const text = JSON.stringify(section('text-button-placement')!.blocks);
		expect(text).toContain('Si actúa sobre lo que tiene arriba, se alinea con ese texto');
		expect(text).toContain('Si va solo al final y actúa sobre toda la pantalla, va centrado');
	});

	it('shows one example of each, with its class', () => {
		const blocks = section('text-button-placement')!.blocks;
		for (const id of ['text-button-aligned', 'text-button-centered']) expect(blocks.some((block) => block.type === 'demo' && block.id === id && block.piece === 'Button'), id).toBe(true);
		expect(readFileSync(file('text-button-aligned'), 'utf8')).toMatch(/class="t-btn t-btn--text[^"]*t-btn--flush"/);
		expect(readFileSync(file('text-button-centered'), 'utf8')).toMatch(/class="t-btn t-btn--text[^"]*t-btn--center"/);
	});
});

describe('the decision pair of the Buttons manual answers with a primary and a secondary', () => {
	const section = docs.sections.find((one) => one.id === 'decision-pair')!;
	const rules = section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []));
	const text = said(section.blocks).join('\n');

	it('says its answers are a primary, or a destructive, and a secondary, and never a tertiary', () => {
		expect(text).toMatch(/como secundaria con su contorno, y al final el siguiente paso, como primaria, o destructiva/);
		expect(rules.join('\n')).toMatch(/son una primaria, o destructiva, y una secundaria/);
		expect([text, ...rules].join('\n')).not.toMatch(/terciaria/);
	});

	it('shows its stacked example with a secondary under the primary', () => {
		const code = readFileSync(fileURLToPath(new URL('./manual/docs/buttons/decision-pair.svelte', import.meta.url)), 'utf8');
		const stacked = code.slice(code.indexOf('Entrar con otra cuenta') - 200, code.indexOf('Apiladas'));
		expect(stacked).toMatch(/<button class="t-btn t-btn--secondary">Entrar con otra cuenta<\/button>\s*<button class="t-btn t-btn--primary">Continuar con mi cuenta<\/button>/);
	});

	it('says as a Not this that postponing is not an answer of the pair, but a centered text button under one primary', () => {
		const not = rules.find((rule) => rule.startsWith('<b>Not this'));
		expect(not).toMatch(/posponer o saltar/);
		expect(not).toMatch(/centrado \(<code>t-btn--center<\/code>\) debajo de una sola primaria/);
	});
});


describe('the Buttons page of the manual says a button does not repeat what its place already names', () => {
	const rule = docs.rules!.join('\n');

	it('names only the action when its title, its section or its row already name what it acts on, with what to do and what not', () => {
		expect(rule).toMatch(/su título, su sección o su fila ya nombran sobre qué actúa/);
		expect(rule).toMatch(/«Quitar» en una sección de turnos, no «Quitar turno»/);
	});

	it('says a screen reader still hears what it acts on', () => {
		expect(rule).toMatch(/lector de pantalla sí dice sobre qué actúa/);
	});

	it('says a button left alone, far from what it names, does name it', () => {
		expect(rule).toMatch(/solo, lejos de lo que nombra, sí lo dice/);
	});
});

describe('the Buttons page of the manual says a button lines up its pressed area with the edge of its block', () => {
	const rule = docs.rules!.find((one) => one.includes('lo que se alinea con el borde'));

	it('says the box it paints when pressed lines up with the edge, never its letters or its icon, with what to do and what not', () => {
		expect(rule).toMatch(/la caja del botón, la que pinta al presionarlo o al pasar el puntero, nunca su letra o su ícono/);
		expect(rule).toMatch(/su fondo nunca se sale del bloque/);
		expect(rule).toMatch(/Sí: «Quitar» con su caja en el borde del campo y su letra adentro\. No: la letra en el borde y el fondo afuera\./);
	});
});


describe('the Buttons page of the manual shows a button that cannot be used and why', () => {
	it('in an example of its own, with the prop that says it, and that a pair does not carry one', () => {
		const blocks = section('disabled-with-its-reason')!.blocks;
		expect(blocks.flatMap(examplesOf)).toEqual(['disabled-with-its-reason']);
		const text = said(blocks).join('\n');
		expect(text).toMatch(/<code>disabledReason<\/code>/);
		expect(text).toMatch(/un lector de pantalla/);
		expect(text).toMatch(/par de decisiones[^.]*no/);
		expect(readFileSync(file('disabled-with-its-reason'), 'utf8')).toMatch(/<Button block disabled=\{[^}]+\} disabledReason="/);
	});
});

describe('the manual says how a button waits and what turns', () => {
	it('in the states of Buttons: the ring and its word, the same width, and nothing before 300 ms', () => {
		const text = said(section('states')!.blocks).join('\n');
		expect(text).toMatch(/<code>busy<\/code> y <code>busyLabel<\/code>/);
		expect(text).toMatch(/300 ms/);
		expect(text).toMatch(/no cambia de ancho/);
	});

	it('in Feedback: what turns goes only inside a button that works, and what each other wait uses', () => {
		const text = said(feedback.sections.find((one) => one.id === 'loading-and-progress')!.blocks).join('\n');
		expect(text).toMatch(/Lo que gira va solo dentro de un botón que trabaja/);
		for (const piece of ['Skeleton', 'Progress', 'Field']) expect(text).toMatch(new RegExp(`${piece}`));
	});
});

describe('the examples of the Buttons manual say the piece they show', () => {
	it('is BottomAction in «Bottom action» and AddButton in «Add button», which are components of their own, and not Button', () => {
		const pieces = (id: string) => [...new Set(section(id)!.blocks.flatMap((block) => (block.type === 'demo' || block.type === 'states' || block.type === 'try' ? [block.piece] : [])))];
		expect(pieces('bottom-action')).toEqual(['BottomAction']);
		expect(pieces('add-button')).toEqual(['AddButton']);
	});
});

describe('the uses of a button that the page of Buttons drew only by its variant', () => {
	it('are each in an example or a rule: with an icon, over content and the two red ones', () => {
		expect(readFileSync(file('in-a-row'), 'utf8')).toMatch(/t-btn--icon[^>]*><svg/);
		expect(said(section('in-a-row')!.blocks).join(' ')).toContain('el ícono va antes del texto');
		expect(readFileSync(file('over-content'), 'utf8')).toContain('t-btn--float');
		expect(said(section('over-content')!.blocks).join(' ')).toContain('en nivel 2');
		expect(said(section('hierarchies')!.blocks).join(' ')).toMatch(/abre la confirmación; la destructiva, dentro de ella, confirma la pérdida/);
	});

	it('leaves in Try it the reason of a disabled button only where it is shown, and says why elsewhere', () => {
		const reason = button.toggles.find(({ prop }) => prop === 'disabledReason')!;
		const on = (...names: string[]) => ({ pick: { Jerarquía: 'Primaria' }, on: Object.fromEntries(names.map((name) => [name, true])) });
		expect(reason.off!(on('Desactivado'))).toBe('Solo desactivado y a todo el ancho');
		expect(reason.off!(on('Desactivado', 'A todo el ancho'))).toBe(false);
	});
});
