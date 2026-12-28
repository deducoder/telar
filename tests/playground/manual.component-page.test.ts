import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { takesNoProps } from './manual/props';
import { sectionsOfManual } from './manual/sections';
import type { Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.replace(/^.*\/|\.ts$/g, ''), docs }));
/** The pages that start with an example to try. */
const presented = pages.filter(({ docs }) => docs.sections.some((section) => section.blocks.some((block) => block.type === 'try')));

/** Whether every component a page presents declares no props: its only state is then the one its example to try draws. */
const bare = (docs: Docs) => [docs.sections.flatMap((section) => section.components ?? [])].some((all) => all.length > 0 && all.every((one) => takesNoProps(readFileSync(new URL(`../../components/${one}/${one}.svelte`, import.meta.url), 'utf8'))));

/** What the sections of a page lack or have too much of for its states: one table in `States`, after its examples, or none when its component has no props. */
function stateProblems(sections: Docs['sections'], without: boolean): string[] {
	const tables = sections.filter(({ blocks }) => blocks.some(({ type }) => type === 'state-table'));
	if (without) return tables.length || sections.some(({ id }) => id === 'states') ? ['it has no props and has a section of states'] : [];
	if (tables.length !== 1 || tables[0].id !== 'states' || tables[0].level !== 2) return ['its states are not in one `States` section'];
	return sections.indexOf(tables[0]) > sections.findIndex(({ id }) => id === 'examples') ? [] : ['its states go after its examples'];
}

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

	it.each(presented)('gathers its states in one table after its examples in $name, unless it has no props', ({ docs }) => {
		expect(stateProblems(docs.sections, bare(docs))).toEqual([]);
	});

	it.each(presented)('ends in the search with its props, when it has them, which one and the rules of $name', ({ name, docs }) => {
		const titles = sectionsOfManual()[`components/${name}`].map(({ title }) => title);
		expect(titles.slice(-2)).toEqual(['Which one', 'Rules']);
		// A component with no props has no section for them
		expect(titles.indexOf('Props')).toBe(bare(docs) ? -1 : titles.length - 3);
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

describe('the states of a page', () => {
	const examples = { id: 'examples', level: 2, title: 'Examples', blocks: [] } as const;
	const states = { id: 'states', level: 2, title: 'States', blocks: [{ type: 'state-table', id: 'try-one', piece: 'One' }] } as const;
	const problems = (sections: unknown, without: boolean) => stateProblems(sections as Docs['sections'], without);

	it('are one table after the examples when the component has props', () => {
		expect(problems([examples, states], false)).toEqual([]);
		for (const wrong of [[examples], [examples, states, states], [examples, { ...states, level: 3 }]]) expect(problems(wrong, false)).toEqual(['its states are not in one `States` section']);
		expect(problems([states, examples], false)).toEqual(['its states go after its examples']);
	});

	it('are no section when the component has no props', () => {
		expect(problems([examples], true)).toEqual([]);
		for (const wrong of [[examples, states], [examples, { ...states, blocks: [] }]]) expect(problems(wrong, true)).toEqual(['it has no props and has a section of states']);
	});
});
