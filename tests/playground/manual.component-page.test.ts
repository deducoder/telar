import { describe, expect, it } from 'vitest';
import { sectionsOfManual } from './manual/sections';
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

	it.each(presented)('gathers its states in one table after its examples in $name', ({ docs }) => {
		const states = docs.sections.filter(({ blocks }) => blocks.some(({ type }) => type === 'state-table'));
		expect(states.map(({ id, level }) => [id, level])).toEqual([['states', 2]]);
		expect(docs.sections.indexOf(states[0])).toBeGreaterThan(docs.sections.findIndex(({ id }) => id === 'examples'));
	});

	it.each(presented)('ends in the search with the props, which one and the rules of $name', ({ name }) => {
		expect(sectionsOfManual()[`components/${name}`].slice(-3).map(({ title }) => title)).toEqual(['Props', 'Which one', 'Rules']);
	});
});
