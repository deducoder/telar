import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { takesNoProps } from './manual/props';
import { sectionsOfManual } from './manual/sections';
import type { Attempt } from './manual/attempt';
import type { Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.replace(/^.*\/|\.ts$/g, ''), docs }));
/** The pages that start with an example to try. */
const presented = pages.filter(({ docs }) => docs.sections.some((section) => section.blocks.some((block) => block.type === 'try')));

/** Whether every component a page presents declares no props, or it presents none and is only classes: its only state is then the one its example to try draws. */
const bare = (docs: Docs) => docs.sections.flatMap((section) => section.components ?? []).every((one) => takesNoProps(readFileSync(new URL(`../../components/${one}/${one}.svelte`, import.meta.url), 'utf8')));

const attempts = import.meta.glob<Attempt>('./manual/docs/*/*.ts', { eager: true, import: 'attempt' });
/** Whether the component a page starts with opens over the page: each of its states takes a window, so they are not side by side in a table. */
const opens = (name: string, docs: Docs) => docs.sections.flatMap(({ blocks }) => blocks.flatMap((block) => (block.type === 'try' ? [!!attempts[`./manual/docs/${name}/${block.id}.ts`].drawn] : [])))[0];

/** What the sections of a page lack or have too much of for its states: one table in `States`, after its examples, or the pills of one example when its component opens over the page, or none when it has no props. */
function stateProblems(sections: Docs['sections'], without: boolean, over = false): string[] {
	const tables = sections.filter(({ id, blocks }) => blocks.some(({ type }) => type === 'state-table' || (over && id === 'states' && type === 'states')));
	if (without) return tables.length || sections.some(({ id }) => id === 'states') ? ['it has no props and has a section of states'] : [];
	if (tables.length !== 1 || tables[0].id !== 'states' || tables[0].level !== 2) return ['its states are not in one `States` section'];
	return sections.indexOf(tables[0]) > sections.findIndex(({ id }) => id === 'examples') ? [] : ['its states go after its examples'];
}

/** The components with no example to try of their own: a part of another one, which its example draws, or what is done by hand in the examples of its section. */
const UNTRIED = ['HeadPill', 'ListItem', 'RemovedPlace', 'Sortable'];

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

	it.each(presented)('gathers its states in one table after its examples in $name, unless it has no props', ({ name, docs }) => {
		expect(stateProblems(docs.sections, bare(docs), opens(name, docs))).toEqual([]);
	});

	it.each(presented)('has an example to try for each component it presents in $name', ({ docs }) => {
		const without = docs.sections.flatMap(({ components, blocks }) => (components ?? []).filter((one) => !blocks.some((block) => block.type === 'try' && block.piece === one)));
		expect(without.filter((one) => !UNTRIED.includes(one))).toEqual([]);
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
		'badges', 'breadcrumbs', 'command-palette', 'desktop', 'dialog', 'disclosure', 'feedback', 'figures', 'footer', 'images', 'line-items', 'locked-row', 'menus-and-dialogs', 'meter', 'navigation', 'on-this-page', 'page-dots', 'pagination', 'progress', 'qr-code', 'sheets', 'side-panel', 'steps', 'surfaces', 'tab-screen', 'tabs', 'time-left', 'toast',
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

	it('are the pills of one example when the component opens over the page', () => {
		const pills = { ...states, blocks: [{ type: 'states', id: 'one-states', piece: 'One', states: [] }] };
		expect(stateProblems([examples, pills] as unknown as Docs['sections'], false, true)).toEqual([]);
		expect(problems([examples, pills], false)).toEqual(['its states are not in one `States` section']);
		expect(stateProblems([examples] as unknown as Docs['sections'], false, true)).toEqual(['its states are not in one `States` section']);
	});

	it('are no section when the component has no props', () => {
		expect(problems([examples], true)).toEqual([]);
		for (const wrong of [[examples, states], [examples, { ...states, blocks: [] }]]) expect(problems(wrong, true)).toEqual(['it has no props and has a section of states']);
	});
});
