// A page of Components is read by skimming: a paragraph says what a piece is, a table says its sizes and each rule starts with its idea in bold
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { Block, Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.slice('./manual/docs/'.length, -'.ts'.length), docs }));

/** The most a paragraph holds: about three lines of its column of 720 and six on a phone. Past it, a paragraph was always saying what a piece is, its sizes and its rules at once. */
const LONGEST = 300;

const plain = (html: string) => html.replace(/<[^>]+>/g, '');

/** What a block says in sentences: its paragraph, or the one of each state of a screen. */
const paragraphs = (block: Block) => (block.type === 'text' ? [block.text] : block.type === 'states' ? block.states.map((one) => one.text) : []);

/** The sizes a paragraph gives: each number that is not code, an example between «», the name of a level, a version or a page of Foundations. A range, «de 2 a 6», is one. */
const sizes = (text: string) =>
	plain(text.replace(/<code>.*?<\/code>/g, '').replace(/«[^»]*»/g, ''))
		.replace(/\b[Nn]ivel \d|\bv\d+\.\d+\.\d+|\b\d\d (?=[A-Z])/g, '')
		.replace(/(\d) a (?=\d)/g, '$1-')
		.match(/\d[\d.,:-]*|\b(?:dos|tres|cuatro|cinco|seis|ocho|diez) segundos/g) ?? [];

/** What a paragraph says, one by one: its sentences, and what a semicolon joins. */
const sayings = (text: string) => plain(text).split(/(?<=[.!?;])\s+(?!\d)/).filter(Boolean);

/** A paragraph mixes when it gives two sizes, which are a table, or a size and something else apart, which is a rule. */
const mixes = (text: string) => sizes(text).length > 1 || (sizes(text).length === 1 && sayings(text).length > 1);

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
			const long = docs.sections.flatMap((section) => section.blocks.flatMap(paragraphs).flatMap((text) => (plain(text).length > LONGEST ? [`${section.id}: ${plain(text).length}`] : [])));
			expect(long).toEqual([]);
		});

		it(`${name}: gives at most one size in a paragraph, in the only sentence it has`, () => {
			const mixed = docs.sections.flatMap((section) => section.blocks.flatMap(paragraphs).flatMap((text) => (mixes(text) ? [`${section.id}: ${text}`] : [])));
			expect(mixed).toEqual([]);
		});
	}
});

describe('what mixes in a paragraph', () => {
	it.each([
		['two sizes', 'Un icono solo, 44 de toque, y 48 el grande.'],
		['a size and a rule in another sentence', 'La tarjeta a alto fijo de 252. La abierta lleva el contorno del acento.'],
		['a size and a rule after a semicolon', 'Sus campos van debajo, a 16; los guarda el botón de la hoja.'],
		['a time in words and a rule', 'Se va solo en cuatro segundos. El tono va en el ícono.']
	])('is %s', (_, text) => expect(mixes(text)).toBe(true));

	it.each([
		['one size in the sentence that says what it is', 'La tarjeta con acciones a alto fijo de 252, igual en teléfono y escritorio.'],
		['a range', 'De 2 a 6 elementos, en su propia sección.'],
		['a level, a version, a page or an example', 'Flota en nivel 2, como en 05 Interaction states. Se quita en la v0.16.0. «12500» queda como «12,500».'],
		['two sentences with no size', 'Se ve igual. No responde.']
	])('is not %s', (_, text) => expect(mixes(text)).toBe(false));
});
