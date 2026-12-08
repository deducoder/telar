import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/inputs';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/inputs/${id}.svelte`, import.meta.url)), 'utf8');
const section = docs.sections.find((one) => one.id === 'range-field')!;

describe('the Range field section of the manual shows a range the product marks wrong', () => {
	it('draws two shifts that overlap, the second marked with the message of the product', () => {
		const demos = section.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []));
		expect(demos).toEqual(['range-field', 'range-field-overlap']);
		const code = example('range-field-overlap');
		expect(code.match(/<RangeField /g)).toHaveLength(2);
		expect(code).toMatch(/invalid="[^"]*encima[^"]*"/);
	});

	it('says that the product marks its own rules with invalid', () => {
		const text = section.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'rules' ? block.items : [])).join('\n');
		expect(text).toMatch(/<code>invalid<\/code>/);
	});
});
