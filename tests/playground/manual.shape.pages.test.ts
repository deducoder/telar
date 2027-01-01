// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { all, drawn, textOf } from './server-drawn';
import { curves, durations, motionRows, steps, tokens } from './manual/foundations/foundations';
import { baseSet } from './manual/icons/icons';

/** The titles of the rules of each page, in order: each one stands over its whole explanation. */
const rules: Record<string, string[]> = {
	space: ['Solo la escala', 'Espacio, no cajas'],
	layout: [`Todo en múltiplos de ${tokens.layout.baseline.replace('px', '')}`, 'Columnas enteras', 'El medianil separa tarjetas', 'Centrado, con eje propio', 'El producto elige la pieza de cada tamaño'],
	radius: ['Elige por función', 'El foco sigue la forma', 'La forma es de Telar'],
	motion: ['Movimiento reducido', 'Solo con tokens'],
	iconography: ['El color del texto', 'Con la primera línea', 'Marcas de redes', 'Sin emoji', 'Estados de flujo', 'Historial y lealtad'],
	statuses: ['Estado o tono', 'Nunca solo el color', 'Aviso y error', 'Lo que no es un estado']
};

describe('the rules of the shape and motion pages (TELAR-280)', () => {
	it.each(Object.entries(rules))('%s gives every rule a short title and its whole explanation', (path, titles) => {
		const section = all(drawn(path), 'section').find((one) => one.querySelector(':scope > h2')?.textContent === 'Rules')!;
		const found = all(section, '.rules > li').map((node) => ({ title: node.querySelector(':scope > b')?.textContent?.trim(), text: node.querySelector(':scope > span')?.textContent?.trim() ?? '' }));
		expect(found.map((one) => one.title)).toEqual(titles);
		for (const one of found) expect(one.text.length, one.title).toBeGreaterThan(20);
	});
});

describe('the scale of Space (TELAR-280)', () => {
	it('shows each step of the scale once, with its token, its value, a bar and its relationship', () => {
		const page = drawn('space');
		const found = all(page, 'ol.scale > li').map((node) => ({ token: node.querySelector('code')!.textContent, bar: node.querySelectorAll('.bar').length, relationship: node.querySelector('[data-use]')!.textContent!.trim() }));
		expect(found.map((one) => one.token)).toEqual(steps(tokens).map((one) => `--${one.name}`));
		for (const one of found) {
			expect(one.bar, one.token!).toBe(1);
			expect(one.relationship.length, one.token!).toBeGreaterThan(10);
		}
		expect(all(page, 'table')).toHaveLength(0);
	});
});

describe('the centered cases of Layout (TELAR-280)', () => {
	it('titles each case that is centered, with its example', () => {
		const page = drawn('layout');
		const cases = all(page, '[data-centered] > li').map((node) => [node.querySelector('b')!.textContent!, node.querySelector('span')!.textContent!.trim()]);
		expect(cases.map((one) => one[0])).toEqual(['Identidad', 'Estado vacío o de éxito', 'Pantalla de un solo foco', 'Aviso de un solo mensaje']);
		for (const [what, example] of cases) expect(example.length, what).toBeGreaterThan(10);
		expect(textOf(page)).toContain('Se centra cuando es:');
	});
});

describe('the nesting of Radius (TELAR-280)', () => {
	it('keeps in Nesting what only the rule and the table by component said', () => {
		const text = textOf(drawn('radius'));
		expect(text).toContain('Si el resultado no está en la escala, se usa el valor más cercano hacia arriba. El checkbox, una pieza de 20 px, lleva 6.');
		expect(text).not.toContain('Anidado: adentro = afuera');
	});
});

describe('the movement of Motion (TELAR-280)', () => {
	it('tells the value and the use of each curve and duration next to its track, and keeps the other tokens on cards', () => {
		const page = drawn('motion');
		const product = motionRows(tokens, 'product');
		const moved = [...curves(tokens), ...durations(tokens)].map((one) => one.name);
		const tracks = all(page, '[data-track]').map((node) => ({ name: node.dataset.track!, value: node.querySelector('[data-value]')?.textContent?.trim(), use: node.querySelector('[data-use]')?.textContent?.trim() ?? '' }));
		expect(tracks.map((one) => one.name)).toEqual(moved);
		for (const track of tracks) {
			const wanted = product.find((one) => one.token === `--${track.name}`)!;
			expect([track.value, track.use], track.name).toEqual([wanted.value, wanted.usage]);
		}
		expect(all(page, 'ul.tokens [data-motion]').map((node) => node.dataset.motion)).toEqual([...product.filter((one) => !moved.includes(one.token.slice(2))), ...motionRows(tokens, 'editorial')].map((one) => one.token));
		expect(all(page, 'table')).toHaveLength(0);
	});

	it('titles each principle and tells in them how the sheet leaves and the menu lives, once', () => {
		const page = drawn('motion');
		const principles = Object.fromEntries(all(page, '[data-principles] > li').map((node) => [node.querySelector('b')!.textContent!, textOf(node.querySelector('span')!).trim()]));
		expect(Object.keys(principles)).toHaveLength(10);
		expect(principles['Entra frenando, sale acelerando']).toContain('sale con --motion-exit y --ease-exit');
		expect(principles['Nace de donde viene']).toContain('El menú llega entero, 8 px desde su botón');
		expect(principles['Nace de donde viene']).toContain('Lo que llega se va por el mismo camino, más rápido.');
		expect(principles['Se puede interrumpir']).toContain('Si la sueltas cerca, regresa con --motion-slide y --spring.');
		const text = textOf(page);
		expect(text).not.toContain('Salidas: la hoja baja');
		expect(text).toContain('Movimiento reducido inactivo.');
		expect(text.match(/las duraciones a \d+ ms/g)).toHaveLength(1);
	});
});

describe('the icons of Iconography (TELAR-280)', () => {
	it('draws the symbol of each meaning next to it', () => {
		const found = all(drawn('iconography'), 'li[data-meaning]').map((node) => ({ drawn: all(node, 'svg path').map((path) => path.getAttribute('d')), named: all(node, 'code').map((code) => code.textContent!) }));
		expect(found).toHaveLength(5);
		for (const one of found) expect(one.drawn).toEqual(one.named.map((name) => baseSet.find((icon) => icon.name === name)!.d));
	});
});
