import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { exampleOfDemo } from './manual/code';
import { docs as feedback } from './manual/docs/feedback';
import { docs as skeleton } from './manual/docs/skeleton';

const folder = new URL('./manual/docs/skeleton/', import.meta.url);

describe('the page of Skeleton', () => {
	it('has what was in Feedback of it, which keeps none of its examples of the wait', () => {
		const loading = feedback.sections.find((section) => section.id === 'loading-and-progress')!;
		expect(loading.blocks.map(({ type }) => type)).toEqual(['text', 'rules']);
		expect(skeleton.sections.map(({ title }) => title)).toEqual(['Try it', 'Examples', 'In a list', 'In a card', 'In a text', 'In people', 'States']);
	});

	it('says which one to use for each wait', () => {
		expect(skeleton.which!.rows.map(([, use]) => use)).toEqual(['Skeleton', 'Progress', 'Button con busy', 'Field con checking', 'Nada']);
	});

	it('says that the container and the product are who tell a screen reader, with an example', () => {
		expect(skeleton.rules!.join(' ')).toContain('<code>aria-busy</code>');
		expect(readFileSync(new URL('in-a-list.svelte', folder), 'utf8')).toContain('aria-busy={loading}');
	});

	it.each(readdirSync(folder).filter((file) => file.endsWith('.svelte') && !file.startsWith('try-')))('gives in %s code to copy with everything it uses', (file) => {
		const source = readFileSync(new URL(file, folder), 'utf8');
		expect([...source.matchAll(/^\timport .* from '(.*)'/gm)].filter(([, from]) => !from.includes('/components/'))).toEqual([]);
		expect(exampleOfDemo(source, file).svelte).toContain("import Skeleton from '@deducoder/telar/components/Skeleton.svelte'");
	});
});
