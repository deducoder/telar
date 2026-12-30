import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// The decision pair (`t-decide`): two answers that weigh the same. They go side by side in equal columns while each label
// with 16 on each side fits in half of the row, and stack at full width with the next step on top when one does not. What
// decides is what each button says, never the width of the screen: every pair of the fixture is in a box of 304.

type Box = { left: number; right: number; top: number; bottom: number; width: number; height: number };
type Pair = { row: Box; other?: Box; next: Box; fill: string[] };

const read = `(() => {
	const box = (el) => { const r = el.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height }; };
	const out = {};
	for (const pair of document.querySelectorAll('.t-decide')) {
		const other = pair.querySelector('[data-answer="other"]');
		out[pair.id] = { row: box(pair), other: other ? box(other) : undefined, next: box(pair.querySelector('[data-answer="next"]')), fill: [...pair.children].map((b) => getComputedStyle(b).backgroundColor) };
	}
	return out;
})()`;

const drawn: Record<number, Record<string, Pair>> = {};
beforeAll(async () => {
	for (const width of [320, 1024]) {
		const page = await openFixture('DecideFixture', { width });
		try {
			drawn[width] = await page.raw.evaluate<Record<string, Pair>>(read);
		} finally {
			await page.close();
		}
	}
}, 60000);

const near = (a: number, b: number) => expect(Math.abs(a - b)).toBeLessThan(0.6);

for (const width of [320, 1024]) {
	describe(`the decision pair on a screen of ${width}`, () => {
		it('puts two short answers side by side in equal columns, the other answer on the left and the next step on the right', () => {
			const { row, other, next } = drawn[width].short;
			near(other!.top, next.top);
			near(other!.width, next.width);
			near(other!.left, row.left);
			near(next.right, row.right);
			near(next.left - other!.right, 8);
		});

		it('stacks them at full width with the next step on top when a label with 16 on each side does not fit in half the row', () => {
			const { row, other, next } = drawn[width].long;
			for (const answer of [other!, next]) {
				near(answer.left, row.left);
				near(answer.right, row.right);
			}
			near(other!.top - next.bottom, 8);
		});

		it('gives one answer alone the full width', () => {
			const { row, next } = drawn[width].one;
			near(next.left, row.left);
			near(next.right, row.right);
		});

		it('gives a tertiary answer next to the primary its same width and height, side by side and stacked', () => {
			for (const name of ['text-short', 'text-long']) {
				const { other, next } = drawn[width][name];
				near(other!.width, next.width);
				near(other!.height, next.height);
				expect(next.height, name).toBe(width < 1024 ? 48 : 40);
			}
			near(drawn[width]['text-short'].other!.top, drawn[width]['text-short'].next.top);
		});

		it('paints the hovered or pressed tertiary answer over its whole box, the same box as the primary', () => {
			for (const name of ['text-hover', 'text-pressed']) {
				const { other, next, fill } = drawn[width][name];
				expect(fill[0], name).not.toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
				// A pressed button shrinks whole
				const size = name === 'text-pressed' ? 0.97 : 1;
				near(other!.width, next.width * size);
				near(other!.height, next.height * size);
			}
		});

		it('keeps a pair of small answers small, both of the same width', () => {
			const { other, next } = drawn[width]['small-short'];
			const small = width < 1024 ? 40 : 32;
			expect(next.height).toBe(small);
			expect(other!.height).toBe(small);
			near(other!.width, next.width);
		});
	});
}

describe('an answer that does not fit in one line of the whole row', () => {
	it.each(['too-long', 'too-long-text', 'too-long-one', 'too-long-word', 'too-long-small'])('stays in the row and is read whole, in more than one line, stacked (%s)', async (name) => {
		const page = await openFixture('DecideFixture', { width: 320 });
		try {
			const row = await page.rect(`#${name}`);
			const answers = await page.raw.locator(`#${name}>.t-btn`).evaluateAll((all) =>
				all.map((one) => {
					const range = document.createRange();
					range.selectNodeContents(one);
					const [box, text] = [one.getBoundingClientRect(), range.getBoundingClientRect()];
					const { lineHeight } = getComputedStyle(one);
					return { left: box.left, right: box.right, top: box.top, bottom: box.bottom, lines: Math.round(text.height / Number.parseFloat(lineHeight)), air: [text.left - box.left, box.right - text.right, text.top - box.top, box.bottom - text.bottom], centered: getComputedStyle(one).textAlign };
				})
			);
			for (const one of answers) {
				near(one.left, row.left);
				near(one.right, row.right);
				expect(one.centered).toBe('center');
				expect(Math.min(one.air[0], one.air[1])).toBeGreaterThanOrEqual(15.9);
				expect(Math.min(one.air[2], one.air[3])).toBeGreaterThanOrEqual(8);
			}
			expect(answers.at(-1)!.lines).toBeGreaterThan(1);
			// The next step on top
			if (answers.length > 1) near(answers[0].top - answers[1].bottom, 8);
		} finally {
			await page.close();
		}
	});
});
