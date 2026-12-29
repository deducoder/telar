import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './manual/docs/range-field';
import { said } from './written';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./manual/docs/range-field/${id}.svelte`, import.meta.url)), 'utf8');
const blocks = docs.sections.flatMap((one) => one.blocks);

describe('the Range field section of the manual shows a range the product marks wrong', () => {
	it('draws two shifts that overlap, the second marked with the message of the product', () => {
		const demos = blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['in-a-form', 'in-a-filter', 'with-days', 'range-field-numbers', 'range-field-quantity', 'range-field-error', 'range-field-overlap', 'range-field-remove']);
		const code = example('range-field-overlap');
		expect(code.match(/<RangeField /g)).toHaveLength(2);
		expect(code).toMatch(/invalid="[^"]*encima[^"]*"/);
	});

	it('says that the product marks its own rules with invalid', () => {
		const text = said(blocks).join('\n');
		expect(text).toMatch(/<code>invalid<\/code>/);
	});

	it('draws ranges with their remove action on the line of their label, whose name a screen reader hears with the label', () => {
		const code = example('range-field-remove');
		const fields = [...code.matchAll(/<div class="t-label-row">\s*<span class="t-label" id="[^"]+">([^<]+)<\/span>\s*<button type="button" class="t-btn t-btn--text t-btn--small" aria-label="([^"]+)">([^<]+)<\/button>/g)];
		expect(fields).toHaveLength(2);
		for (const [, label, name, text] of fields) {
			expect(text).toBe('Quitar');
			expect(name.toLowerCase()).toContain(label.toLowerCase());
		}
		const text = said(blocks).join('\n');
		expect(text).toMatch(/<code>t-label-row<\/code>/);
		expect(text).toMatch(/lector de pantalla oye también la etiqueta/);
	});
});
