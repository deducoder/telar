import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { docs } from './playground/manual/docs/selection';

const example = (id: string) => readFileSync(fileURLToPath(new URL(`./playground/manual/docs/selection/${id}.svelte`, import.meta.url)), 'utf8');

describe('the Selection page of the manual shows a group of options with its name and its help (TELAR-471)', () => {
	it('has a section with a fieldset whose legend names the group and whose help goes under it, before the options', () => {
		const section = docs.sections.find((one) => one.id === 'group-of-options');
		expect(section?.title).toBe('Group of options');
		const text = section!.blocks.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
		expect(text).toMatch(/lleva su nombre como título, en la letra de títulos, y debajo una ayuda breve/);
		expect(text).toMatch(/el lector de pantalla dice el nombre del grupo/);
		expect(section!.blocks.flatMap((block) => (block.type === 'demo' ? [block.id] : []))).toEqual(['group-of-options']);
		expect(example('group-of-options')).toMatch(/<fieldset class="t-fieldset">\s*<legend>[^<]+<\/legend>\s*<p class="t-help">[^<]+<\/p>\s*<div[^>]*>\s*<label class="t-choice">/);
	});
});
