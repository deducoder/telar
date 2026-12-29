// What left Telar in v0.16.0 is not told any more as something that will leave
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' });

const told = Object.entries(pages)
	.filter(([, docs]) => docs)
	.flatMap(([file, docs]) =>
		docs.sections.flatMap((section) =>
			section.blocks.flatMap((block) => (block.type === 'text' && block.text.includes('v0.16.0') ? [[file.slice('./manual/docs/'.length, -'.ts'.length), section.id, block.text]] : []))
		)
	);

describe('the manual after v0.16.0 removed what it announced', () => {
	it('announces nothing that leaves in it', () => {
		expect(told).toEqual([]);
	});

	it('puts, in the examples of the actions of a page head, the buttons of the product in HeadPill', () => {
		const sources = import.meta.glob<string>('./manual/docs/{app-bar/your-own-buttons,icon-button/in-a-header}.svelte', { eager: true, query: '?raw', import: 'default' });
		expect(Object.keys(sources)).toHaveLength(2);
		for (const [file, source] of Object.entries(sources)) {
			expect(source, file).toMatch(/<HeadPill label="[^"]+">\s*<(button|IconButton)/);
			expect(source, file).not.toContain('t-headpill');
		}
	});
});
