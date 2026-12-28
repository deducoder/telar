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

describe('a component that is new', () => {
	/** The pages from before this presentation. TELAR-647, 648 and 649 take them out of here one by one: none is added. */
	const before = [
		'autocomplete', 'badges', 'breadcrumbs', 'buttons', 'checkbox', 'choice', 'command-palette', 'copy-button', 'date-picker', 'desktop', 'dialog',
		'disclosure', 'feedback', 'field', 'figures', 'footer', 'images', 'inputs', 'line-items', 'lists', 'locked-row', 'menus-and-dialogs', 'meter',
		'navigation', 'on-this-page', 'page-dots', 'pagination', 'progress', 'qr-code', 'range-field', 'selection', 'sheets', 'side-panel', 'steps',
		'surfaces', 'switch', 'tab-screen', 'tabs', 'time-left', 'time-picker', 'toast'
	];

	it('is presented with its example to try, which has the rest of its page', () => {
		const without = pages.filter((page) => !presented.includes(page)).map(({ name }) => name).sort();
		expect(without.filter((name) => !before.includes(name)), 'Present it with an example to try: tests/playground/README.md says how').toEqual([]);
		// A page that already has it leaves the list, which only gets shorter
		expect(before.filter((name) => !without.includes(name)), 'Take it out of the list').toEqual([]);
	});

	it('says which one to use and its rules', () => {
		for (const { name, docs } of presented) {
			expect(docs.which?.rows.length, name).toBeGreaterThan(1);
			expect(docs.rules?.length, name).toBeGreaterThan(1);
		}
	});
});
