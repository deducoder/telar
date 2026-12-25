// A page of Components is read by skimming: a paragraph says what a piece is, a table says its sizes and each rule starts with its idea in bold
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.slice('./manual/docs/'.length, -'.ts'.length), docs }));

/** The most a paragraph holds: about three lines of its column of 720 and six on a phone. Past it, a paragraph was always saying what a piece is, its sizes and its rules at once. */
const LONGEST = 300;

const plain = (html: string) => html.replace(/<[^>]+>/g, '');

describe('each page of Components can be skimmed', () => {
	it('reads every page of the folder', () => {
		const files = readdirSync(fileURLToPath(new URL('./manual/pages/components/', import.meta.url)));
		expect(pages.map((one) => `${one.name}.svelte`).sort()).toEqual(files.sort());
	});

	for (const { name, docs } of pages) {
		it(`${name}: starts each rule with its idea in bold, of two to seven words and with its period, and the rule after it`, () => {
			const rules = [...docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'rules' ? block.items : []))), ...(docs.rules ?? [])];
			for (const rule of rules) {
				const [, idea, rest] = rule.match(/^<b>(.+?)<\/b> (.+)$/s) ?? [];
				expect(idea, rule).toMatch(/\.$/);
				expect(rest?.length, rule).toBeGreaterThan(0);
				const words = plain(idea).split(/\s+/).length;
				expect(words >= 2 && words <= 7, `${words} words: ${rule}`).toBe(true);
			}
		});

		it(`${name}: keeps each paragraph short enough to say one thing`, () => {
			const long = docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'text' && plain(block.text).length > LONGEST ? [`${section.id}: ${plain(block.text).length}`] : [])));
			expect(long).toEqual([]);
		});
	}
});
