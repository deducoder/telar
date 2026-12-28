import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.replace(/^.*\/|\.ts$/g, ''), docs }));
/** The pages that start with an example to try. */
const presented = pages.filter(({ docs }) => docs.sections.some((section) => section.blocks.some((block) => block.type === 'try')));

describe('the page of a component with an example to try', () => {
	it.each(presented)('has from three to five more examples in $name, each one with its name and the sentence that explains it', ({ docs }) => {
		const from = docs.sections.findIndex(({ id }) => id === 'examples');
		expect(docs.sections[from]).toMatchObject({ level: 2, title: 'Examples' });
		const rest = docs.sections.slice(from + 1);
		const examples = rest.slice(0, rest.findIndex(({ level }) => level === 2) + 1 ? rest.findIndex(({ level }) => level === 2) : undefined);
		expect(examples.length).toBeGreaterThanOrEqual(3);
		expect(examples.length).toBeLessThanOrEqual(5);
		for (const { title, blocks } of examples) {
			expect(blocks.map(({ type }) => type), title).toEqual(['text', 'demo']);
			// What explains it goes over it, once
			expect(blocks[1], title).not.toHaveProperty('caption');
		}
	});
});
