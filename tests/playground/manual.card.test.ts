// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/surfaces';
import OpensItsDetail from './manual/docs/surfaces/opens-its-detail.svelte';
import { all, bodyOf } from './server-drawn';
import { said } from './written';

describe('Card in the page of Cards of the manual', () => {
	it('shows cards that open their detail, each one link with its title, and says when a card does', () => {
		const blocks = docs.sections.flatMap((one) => one.blocks);
		expect(blocks).toContainEqual(expect.objectContaining({ type: 'demo', id: 'opens-its-detail' }));
		const cards = all(bodyOf(OpensItsDetail), '.t-card').map((card) => [card.classList.contains('t-card--open'), card.querySelectorAll('a').length, card.querySelector('h4 > a')!.textContent]);
		expect(cards).toEqual([[true, 1, 'Mural del centro'], [true, 1, 'Taller de dibujo']]);
		const text = said(blocks).join('\n');
		for (const rule of ['Una tarjeta tiene botones o abre su detalle, no las dos cosas', 'todas las tarjetas abren su detalle o ninguna', 'La flecha «›» es de las filas']) expect(text).toContain(rule);
		expect(JSON.stringify(docs)).not.toContain('sus botones actúan sin abrirla');
	});
});
