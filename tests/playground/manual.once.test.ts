import { describe, expect, it } from 'vitest';
import type { Docs } from './manual/docs/types';
import { docs as codeDisplay } from './manual/docs/code-display';
import { docs as feedback } from './manual/docs/feedback';

const titles = (docs: Docs) => docs.sections.map((section) => section.title);

// A piece is documented on one page of the manual: the page of its own, and no section of another page repeats it
describe('each piece of Telar is documented on only one page of the manual', () => {
	it('leaves Toast and Code display out of Feedback, which has them on their own pages', () => {
		expect(titles(feedback)).not.toContain('Toast');
		expect(titles(feedback)).not.toContain('Code display');
		// Nor its rules: Toast says its own
		expect((feedback.rules ?? []).filter((rule) => /\bun toast\b|\bsolo toast\b/i.test(rule))).toEqual([]);
	});

	it('tells what Code display is on its own page, before its variants: the QR, the code, and the rules of the tile and the grid', () => {
		const [first] = codeDisplay.sections;
		expect([first.title, first.level]).toEqual(['Code display', 2]);
		const blocks = first.blocks;
		expect(blocks.find((block) => block.type === 'demo')).toMatchObject({ id: 'code-display', piece: 'CodeDisplay' });
		const rules = blocks.flatMap((block) => (block.type === 'rules' ? block.items : [])).join(' ');
		expect(rules).toContain('teja clara de 200');
		expect(titles(codeDisplay)).toContain('Code display in a box');
	});
});
