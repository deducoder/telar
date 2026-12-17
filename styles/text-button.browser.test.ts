import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 1000 } as const;

/** Where the text of a block starts, and where the button under it starts, its letters or its icon, and its box. */
const read = (id: string) => {
	const block = document.getElementById(id)!;
	const glyph = (node: Node) => {
		const range = document.createRange();
		range.setStart(node, 0);
		range.setEnd(node, 1);
		return range.getBoundingClientRect().left;
	};
	const firstText = (element: Element) => {
		const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, { acceptNode: (node) => (node.textContent!.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP) });
		return walker.nextNode()!;
	};
	const button = block.querySelector('.t-btn')!;
	const box = button.getBoundingClientRect();
	const icon = button.querySelector('.t-ico');
	const parent = block.getBoundingClientRect();
	return {
		text: glyph(firstText(block.querySelector('.text')!)),
		start: icon ? icon.getBoundingClientRect().left : glyph(firstText(button)),
		letters: glyph(firstText(button)),
		left: box.left,
		height: box.height,
		before: box.left - parent.left,
		after: parent.right - box.right
	};
};

for (const theme of behaviorThemes) {
	describe(`a text button that acts on the block above it (${theme})`, () => {
		it('starts its letters or its icon where the text of the block starts, with a touch area 44 high that starts 12 before them', async () => {
			const page = await openFixture('TextButtonFixture', { ...phone, theme });
			try {
				for (const id of ['aligned', 'aligned-icon', 'aligned-small']) {
					const one = await page.raw.evaluate(read, id);
					expect(Math.abs(one.start - one.text), id).toBeLessThanOrEqual(0.5);
					expect(one.height, id).toBeGreaterThanOrEqual(44);
					expect(Math.round(one.start - one.left), id).toBe(12);
				}
			} finally {
				await page.close();
			}
		});
	});

	describe(`a text button that stands alone at the end of the content (${theme})`, () => {
		it('is centered, in a block and in a column', async () => {
			const page = await openFixture('TextButtonFixture', { ...phone, theme });
			try {
				for (const id of ['centered-block', 'centered-column']) {
					const one = await page.raw.evaluate(read, id);
					expect(one.before, id).toBeGreaterThan(40);
					expect(Math.abs(one.before - one.after), id).toBeLessThanOrEqual(1);
				}
			} finally {
				await page.close();
			}
		});
	});
}
