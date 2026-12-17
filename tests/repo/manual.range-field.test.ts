import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/inputs';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'range-field')!;

describe('the Range field section of the manual shows a range the product marks wrong', () => {
	it('draws two shifts that overlap, the second marked with the message of the product', () => {
		const demos = section.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['range-field', 'range-field-overlap', 'range-field-remove']);
		const code = example('range-field-overlap');
		expect(code.match(/<RangeField /g)).toHaveLength(2);
		expect(code).toMatch(/invalid="[^"]*encima[^"]*"/);
	});

	it('says that the product marks its own rules with invalid', () => {
		const text = section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/<code>invalid<\/code>/);
	});

	it('draws ranges with their remove action on the line of their label, whose name a screen reader hears with the label', () => {
		const code = example('range-field-remove');
		const fields = [...code.matchAll(/<div class="t-label-row">\s*<span class="t-label">([^<]+)<\/span>\s*<button type="button" class="t-btn t-btn--text t-btn--small" aria-label="([^"]+)">([^<]+)<\/button>/g)];
		expect(fields).toHaveLength(2);
		for (const [, label, name, text] of fields) {
			expect(text).toBe('Quitar');
			expect(name.toLowerCase()).toContain(label.toLowerCase());
		}
		const text = section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/<code>t-label-row<\/code>/);
		expect(text).toMatch(/lector de pantalla oye también la etiqueta/);
	});
});
