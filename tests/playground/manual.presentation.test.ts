import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { components } from '../guard/components';
import type { Docs } from './manual/docs/types';

const pages = Object.entries(import.meta.glob<Docs>('./manual/docs/*.ts', { eager: true, import: 'docs' }))
	.filter(([, docs]) => docs)
	.map(([file, docs]) => ({ name: file.replace(/^.*\/|\.ts$/g, ''), docs }));
const names = components(fileURLToPath(new URL('../../', import.meta.url))).map(({ name }) => name);

/** The components each section presents, by the page and the address of the section. */
const presented = pages.flatMap(({ name, docs }) => docs.sections.flatMap((section) => (section.components ?? []).map((component) => ({ component, at: `${name}#${section.id}` }))));

describe('the components the sections of the manual present', () => {
	it('are components of the package, and each one is presented in only one section of the whole manual', () => {
		expect(presented.length).toBeGreaterThan(50);
		expect(presented.filter(({ component }) => !names.includes(component))).toEqual([]);
		expect(presented.filter(({ component }, at) => presented.findIndex((one) => one.component === component) !== at)).toEqual([]);
	});

	it('include every component that an example of the manual shows', () => {
		const shown = new Set(pages.flatMap(({ docs }) => docs.sections.flatMap((section) => section.blocks.flatMap((block) => (block.type === 'demo' && names.includes(block.piece) ? [block.piece] : [])))));
		const missing = [...shown].filter((piece) => !presented.some(({ component }) => component === piece));
		// Its place is Screen flows, a page of Foundations
		expect(missing).toEqual(['FlowScreen']);
	});

	it('are none in what is only classes, a rule or a screen made of other pieces', () => {
		const without = ['footer', 'locked-row', 'detail-sheet'];
		expect(pages.filter(({ docs }) => !docs.sections.some((section) => section.components)).map(({ name }) => name).sort()).toEqual(without.sort());
		const classes = { buttons: ['link', 'decision-pair'], feedback: ['empty-state', 'loading-and-progress'], lists: ['row', 'section-head'], selection: ['check-and-radio', 'choice-row', 'swatch'], surfaces: ['brand-tints'], 'photo-cards': ['grid', 'price-in-the-detail'] };
		for (const [name, ids] of Object.entries(classes)) for (const id of ids) {
			const section = pages.find((page) => page.name === name)!.docs.sections.find((one) => one.id === id);
			expect(section, `${name}#${id}`).toBeDefined();
			expect(section!.components, `${name}#${id}`).toBeUndefined();
		}
	});
});
