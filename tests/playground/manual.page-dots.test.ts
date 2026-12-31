import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { examplesOf } from './drawn';
import { docs } from './manual/docs/page-dots';
import { docs as timeLeft } from './manual/docs/time-left';
import { said } from './written';

const example = (path: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/${path}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'first-and-last')!;

describe('the Page dots page of the manual shows the position dots', () => {
	it('has a section with the row on its first and on its last card, a row of the product', () => {
		const demos = section.blocks.flatMap(examplesOf);
		expect(demos).toEqual(['position-dots-first', 'position-dots-last']);
		for (const id of demos) {
			expect(example(`page-dots/${id}`), id).toMatch(/<div class="slides">/);
			expect(example(`page-dots/${id}`), id).toMatch(/<PageDots count=\{3\}/);
		}
	});

	it('says when the dots are used and how the current one looks', () => {
		const text = [...said(docs.sections.find((one) => one.id === 'try-it')!.blocks), ...docs.rules!].join('\n');
		expect(text).toMatch(/Solo en una fila que se desliza de una en una a todo el ancho/);
		expect(text).toMatch(/una fila donde asoma la siguiente no los lleva/);
		expect(docs.rules!.join('\n')).toMatch(/Nunca el punto actual del mismo tamaño, solo más oscuro: depende solo del color y casi no se nota el movimiento/);
	});
});

describe('the Time left page of the manual shows the time something has left', () => {
	it('draws it running, near the end and ended', () => {
		const code = example('time-left/time-left');
		expect(code).toContain('const start = [95, 12, 0];');
		expect(code).toMatch(/<TimeLeft \{minutes\} warnAt=\{15\}/);
	});

	it('says how it warns, that it is heard and that it never takes the accent', () => {
		const text = [...said(timeLeft.sections.flatMap((one) => one.blocks)), ...timeLeft.rules!].join('\n');
		expect(text).toMatch(/pasa a aviso/);
		expect(text).toMatch(/como temporizador, y el paso a aviso se anuncia una sola vez/);
		expect(timeLeft.rules!.join('\n')).toContain('Nunca el tiempo en añil: se confunde con la acción.');
	});
});
