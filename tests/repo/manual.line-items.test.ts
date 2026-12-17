import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/line-items';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/line-items/${id}.svelte`, import.meta.url)), 'utf8');

describe('the Line items page of the manual shows the lines that ran out', () => {
	const section = docs.sections.find((one) => one.id === 'not-available');

	it('has a section after Edit with its example', () => {
		expect(section).toMatchObject({ level: 3, title: 'Not available' });
		const ids = docs.sections.map((one) => one.id);
		expect(ids.indexOf('not-available')).toBe(ids.indexOf('edit') + 1);
		expect(section!.blocks.some((block) => block.type === 'demo' && block.id === 'not-available' && block.piece === 'LineItems')).toBe(true);
	});

	it('puts the lines that ran out in their own section, under the lines that can be ordered', () => {
		const code = example('not-available');
		const sections = [...code.matchAll(/<div class="t-section">[\s\S]*?<h4>([^<]+)<\/h4>([\s\S]*?)(?=<div class="t-section">|$)/g)].map((found) => ({ title: found[1], body: found[2] }));
		expect(sections.map((one) => one.title)).toEqual(['Elementos', 'No disponible']);
		expect(sections[0].body).toMatch(/class="t-stepper t-stepper--small"/);
		expect(sections[0].body).not.toMatch(/is-off/);
		expect(sections[1].body).toMatch(/class="t-li t-li--edit is-off"/);
		expect(sections[1].body).toMatch(/class="t-stepper t-stepper--small"/);
		expect(sections[1].body.match(/<button[^>]*>/g)!.every((button) => / disabled/.test(button))).toBe(true);
		expect(sections[1].body).not.toMatch(/t-badge/);
	});

	it('says how a line that ran out looks', () => {
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/en su propia sección, debajo/);
		expect(text).toMatch(/a la mitad, con su stepper y la cantidad que tenía/);
		expect(text).toMatch(/Se quita deslizando/);
		expect(text).toMatch(/Mide lo mismo que una línea con stepper/);
	});
});
