import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 1000 } as const;

/** A text button is 48 high; the small one 40, and it is touched in 44 (`button-size.browser.test.ts`). */
const HEIGHT: Record<string, number> = { 'aligned-small': 40 };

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
		lettersEnd: (() => {
			const range = document.createRange();
			range.selectNodeContents(firstText(button));
			return range.getBoundingClientRect().right;
		})(),
		right: box.right,
		left: box.left,
		height: box.height,
		before: box.left - parent.left,
		after: parent.right - box.right
	};
};

for (const theme of behaviorThemes) {
	describe(`a text button that acts on the block above it (${theme})`, () => {
		it('starts its whole box, the one it paints when pressed, where the text of the block starts, at the height of its button, with its letters or its icon 21 inside it at each side, in a block or in a column', async () => {
			const page = await openFixture('TextButtonFixture', { ...phone, theme });
			try {
				for (const id of ['aligned', 'aligned-icon', 'aligned-small', 'aligned-column']) {
					const one = await page.raw.evaluate(read, id);
					expect(Math.abs(one.left - one.text), id).toBeLessThanOrEqual(0.5);
					expect(Math.round(one.height), id).toBe(HEIGHT[id] ?? 48);
					expect(Math.round(one.start - one.left), id).toBe(21);
					expect(Math.round(one.right - one.lettersEnd), id).toBe(21);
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

	describe(`the focus ring of an aligned or a centered text button (${theme})`, () => {
		it('is the 1.5 line of Telar, 2 away, around the whole box', async () => {
			const page = await openFixture('TextButtonFixture', { ...phone, theme });
			try {
				const expected = await page.raw.evaluate(() => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px';
					const style = getComputedStyle(probe);
					const ring = [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' ');
					probe.remove();
					return ring;
				});
				for (const id of ['aligned', 'aligned-icon', 'aligned-small', 'aligned-column', 'centered-block', 'centered-column']) {
					await page.raw.focus(`#${id} .t-btn`);
					await page.raw.keyboard.press('Shift');
					const one = await page.raw.evaluate((id) => {
						const button = document.querySelector(`#${id} .t-btn`) as HTMLElement;
						const style = getComputedStyle(button);
						const range = document.createRange();
						const text = [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())!;
						range.selectNodeContents(text);
						const box = button.getBoundingClientRect();
						const letters = range.getBoundingClientRect();
						return { focused: button.matches(':focus-visible'), ring: [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' '), height: box.height, before: letters.left - box.left, after: box.right - letters.right };
					}, id);
					expect(one.focused, id).toBe(true);
					expect(one.ring, id).toBe(expected);
					expect(Math.round(one.height), id).toBe(HEIGHT[id] ?? 48);
					expect(one.before, id).toBeGreaterThanOrEqual(12);
					expect(one.after, id).toBeGreaterThanOrEqual(12);
				}
			} finally {
				await page.close();
			}
		});
	});
}
