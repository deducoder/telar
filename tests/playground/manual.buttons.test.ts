import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/buttons';
import { docs as navigation } from './manual/docs/navigation';

const file = (id: string) => fileURLToPath(new URL(`./manual/docs/buttons/${id}.svelte`, import.meta.url));

const section = (id: string) => docs.sections.find((one) => one.id === id);

describe('the Buttons page of the manual says when a button is 48 and when 40', () => {
	it('tells in «Sizes» that the main action of a view is 48 and that inside a card or a section goes the one of 40, touched in 44', () => {
		const text = section('sizes')!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join(' ');
		expect(text).toContain('48 es el de la acción principal de una vista.');
		expect(text).toContain('40 (<code>t-btn--small</code>) va dentro de una tarjeta o de una sección');
		expect(text).toContain('en el pie de una tarjeta ya mide 40 sin escribir nada');
		expect(text).toContain('se toca en 44');
		const demo = readFileSync(file('sizes'), 'utf8');
		expect(demo).toContain('48 de alto · la acción principal de una vista');
		expect(demo).toContain('40 de alto · dentro de una tarjeta o de una sección');
	});
});

describe('the Buttons page of the manual says how many buttons of each hierarchy a screen or sheet carries', () => {
	it('has a section «How many» right after «Hierarchies»', () => {
		const ids = docs.sections.map((one) => one.id);
		expect(ids[ids.indexOf('hierarchies') + 1]).toBe('how-many');
		expect(section('how-many')).toMatchObject({ level: 2, title: 'How many' });
	});

	it('tells, for each type, how many go in a screen or sheet and what for', () => {
		const table = section('how-many')!.blocks.find((block) => block.type === 'table');
		expect(table).toEqual({
			type: 'table',
			head: ['Tipo', 'Cuántos, por pantalla u hoja', 'Para qué'],
			rows: [
				['Primaria', 'Una, como máximo', 'El siguiente paso. Si no hay uno claro, no hay primaria.'],
				['Secundaria', 'Una, como máximo, y solo junto a la primaria', 'La otra respuesta de la misma decisión: forman el par.'],
				['Terciaria', 'Las que hagan falta, de dos en dos como máximo por fila', 'Acciones sobre un dato (llamar, ver ubicación) o la otra respuesta cuando ya hay una secundaria en pantalla. Con más de dos juntas, una lista de acciones o un menú.'],
				['De ícono, en la cabecera', 'Una sola, o una pastilla de dos', 'A la izquierda, lo de más valor; a la derecha, la alternativa.'],
				['De ícono, en una tarjeta', 'Una', 'Los ajustes de la cosa misma (tarjeta de resumen).']
			]
		});
	});

	it('says that without a clear next step there is no primary, and that more than two tertiaries together are a list of actions or a menu', () => {
		const text = JSON.stringify(section('how-many')!.blocks);
		expect(text).toContain('Si no hay uno claro, no hay primaria.');
		expect(text).toContain('Con más de dos juntas, una lista de acciones o un menú.');
	});
});

describe('the Buttons page of the manual shows a sheet that follows the rule of how many buttons', () => {
	it('draws the sheet in the section «How many» and says that buttons shown together measure the same', () => {
		const blocks = section('how-many')!.blocks;
		expect(blocks.some((block) => block.type === 'demo' && block.id === 'how-many' && block.piece === 'Button')).toBe(true);
		expect(JSON.stringify(blocks)).toContain('Botones juntos siempre miden lo mismo.');
	});

	it('carries one primary, one secondary and a pair of small tertiaries', () => {
		expect(existsSync(file('how-many'))).toBe(true);
		const code = readFileSync(file('how-many'), 'utf8');
		expect(code).toMatch(/<div class="t-sheet t-sheet--detail">/);
		expect(code.match(/class="t-btn t-btn--primary/g)).toHaveLength(1);
		expect(code.match(/class="t-btn t-btn--secondary/g)).toHaveLength(1);
		expect(code.match(/class="t-btn t-btn--text t-btn--small"/g)).toHaveLength(2);
		expect(code.match(/class="t-btn /g)).toHaveLength(4);
	});
});

describe('the Buttons page of the manual shows the add button', () => {
	it('draws it under a list and under a group, in a section of its own after the link', () => {
		const ids = docs.sections.map((one) => one.id);
		expect(ids[ids.indexOf('link') + 1]).toBe('add-button');
		expect(section('add-button')).toMatchObject({ level: 2, title: 'Add button' });
		const demos = section('add-button')!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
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
	const states = ['bottom-action', 'bottom-action-quiet', 'bottom-action-busy', 'bottom-action-disabled'];

	it('draws it normal, quiet, waiting and disabled over a list, in a section of its own after create in the header', () => {
		const ids = docs.sections.filter((one) => one.level === 2).map((one) => one.id);
		expect(ids[ids.indexOf('create-in-the-header') + 1]).toBe('bottom-action');
		expect(section('bottom-action')).toMatchObject({ level: 2, title: 'Bottom action' });
		const demos = section('bottom-action')!.blocks.flatMap((block) => (block.type === 'demo' ? [block] : []));
		// After its four states, the list that passes under it with the fade and the same list at its end, with the fade off (TELAR-354)
		expect(demos.map((one) => one.id)).toEqual([...states, 'bottom-action-scroll', 'bottom-action-end']);
		for (const demo of demos.filter((one) => states.includes(one.id))) {
			expect(demo.screen).toBeGreaterThan(0);
			const code = readFileSync(file(demo.id), 'utf8');
			expect(code).toContain('<BottomAction');
			expect(code).toContain('class="t-row"');
		}
		expect(readFileSync(file('bottom-action-quiet'), 'utf8')).toContain(' quiet');
		expect(readFileSync(file('bottom-action-busy'), 'utf8')).toContain(' busy');
		expect(readFileSync(file('bottom-action-disabled'), 'utf8')).toContain(' disabled');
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
	it('has a section «Create in the header» that says where it goes and shows it, with no floating button', () => {
		expect(section('create-in-the-header')).toMatchObject({ level: 2, title: 'Create in the header' });
		const [first, second] = section('create-in-the-header')!.blocks;
		expect(first).toMatchObject({ type: 'text' });
		for (const said of ['cabecera de la pestaña', 't-headpill', 'TabScreen', 'actions']) expect(JSON.stringify(first)).toContain(said);
		expect(second).toMatchObject({ type: 'demo', id: 'create-in-the-header' });
		const code = readFileSync(file('create-in-the-header'), 'utf8');
		expect(code).toMatch(/<header class="t-pagehead t-pagehead--tab">[\s\S]*<div class="t-headpill"[\s\S]*aria-label="Crear elemento"/);
	});

	it('shows nothing of the floating button, neither in its texts, in the code of its examples nor in Navigation', () => {
		const demos = docs.sections.flatMap((one) => one.blocks).flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		const sources = [JSON.stringify(docs), JSON.stringify(navigation), ...demos.map((id) => readFileSync(file(id), 'utf8'))];
		for (const source of sources) expect(source).not.toMatch(/\bFab\b|\bFAB\b|t-fab|[Ff]loating action|[Aa]cción flotante/);
	});

	it('gives the header as what to use to create, and never a button that floats over the list', () => {
		const create = docs.which!.rows.find((row) => row[0].startsWith('Crear'))!;
		expect(create[1]).toContain('cabecera');
		expect(create[2]).toBe('Un botón que flota sobre la lista');
		expect(docs.rules).toContain('Crear nunca flota sobre la lista: va en la cabecera de la pestaña.');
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
	const text = section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');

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
		const not = rules.find((rule) => rule.startsWith('Not this'));
		expect(not).toMatch(/posponer o saltar/);
		expect(not).toMatch(/centrado \(<code>t-btn--center<\/code>\) debajo de una sola primaria/);
	});
});


describe('the Buttons page of the manual says a button does not repeat what its place already names', () => {
	const rule = docs.rules!.find((one) => one.includes('nombra solo la acción'));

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
	it('in its states, with the prop that says it, and that a pair does not carry one', () => {
		const states = docs.sections.find((one) => one.id === 'states')!.blocks;
		expect(states.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toContain('disabled-with-its-reason');
		const text = states.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/<code>disabledReason<\/code>/);
		expect(text).toMatch(/un lector de pantalla/);
		expect(text).toMatch(/par de decisiones[^.]*no/);
		expect(readFileSync(file('disabled-with-its-reason'), 'utf8')).toMatch(/<Button block disabled disabledReason="/);
	});
});

describe('the examples of the Buttons manual say the piece they show', () => {
	it('is BottomAction in «Bottom action» and AddButton in «Add button», which are components of their own, and not Button', () => {
		const pieces = (id: string) => [...new Set(section(id)!.blocks.flatMap((block) => (block.type === 'demo' ? [block.piece] : [])))];
		expect(pieces('bottom-action')).toEqual(['BottomAction']);
		expect(pieces('add-button')).toEqual(['AddButton']);
	});
});
