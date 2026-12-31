import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

/** What a line of a list of cards looks like: its background, its corners, its padding, the line on top and where it sits. */
const card = (id: string) => {
	const line = document.getElementById(id)!;
	const style = getComputedStyle(line);
	const probe = document.createElement('div');
	probe.style.cssText = 'background:var(--surface-alt);border-radius:var(--radius-card)';
	line.parentElement!.append(probe);
	const want = getComputedStyle(probe);
	const expected = { background: want.backgroundColor, radius: want.borderTopLeftRadius };
	probe.remove();
	const box = line.getBoundingClientRect();
	return {
		background: style.backgroundColor,
		radius: style.borderTopLeftRadius,
		expected,
		padding: [style.paddingTop, style.paddingRight, style.paddingBottom, style.paddingLeft],
		border: style.borderTopWidth,
		lineImage: style.backgroundImage,
		top: box.top,
		bottom: box.bottom,
		height: box.height
	};
};

for (const theme of ['light', 'dark'] as const) {
	describe(`the lines of an order that is adjusted, each a card of its own (${theme})`, () => {
		it('draws each line with its background and its corners, 8 apart, with no line between them', async () => {
			const page = await openFixture('LineCardsFixture', { ...phone, theme });
			try {
				const [one, two] = [await page.raw.evaluate(card, 'one'), await page.raw.evaluate(card, 'two')];
				for (const line of [one, two]) {
					expect([line.background, line.radius]).toEqual([line.expected.background, line.expected.radius]);
					expect(line.padding).toEqual(['12px', '16px', '12px', '16px']);
					expect([line.border, line.lineImage]).toEqual(['0px', 'none']);
				}
				expect(two.top - one.bottom).toBe(8);
				// The list itself has no background of its own: only its cards do
				expect(await page.raw.evaluate(() => getComputedStyle(document.getElementById('cards')!).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
			} finally {
				await page.close();
			}
		});

		it('keeps a line that ran out as tall as a line with its stepper, on its own card', async () => {
			const page = await openFixture('LineCardsFixture', { ...phone, theme });
			try {
				const [on, off] = [await page.raw.evaluate(card, 'one'), await page.raw.evaluate(card, 'off')];
				expect(off.background).toBe(off.expected.background);
				expect(Math.abs(on.height - off.height)).toBeLessThanOrEqual(0.5);
			} finally {
				await page.close();
			}
		});
	});
}

for (const theme of behaviorThemes) {
	describe(`the place of a line removed from an order that is adjusted (${theme})`, () => {
		it('leaves in the place of a removed line its same height, with Deshacer at the right and its text cut to the lines it had', async () => {
			const page = await openFixture('LineCardsFixture', { ...phone, theme });
			try {
				const read = await page.raw.evaluate(() =>
					['a', 'b', 'c'].map((id) => {
						const line = document.getElementById(id)!;
						const place = document.getElementById(`${id}-place`)!;
						const lines = (name: Element) => Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight));
						// What RemovedPlace does when it appears: it counts the lines of each text with the width it had in the line
						place.classList.add('is-counting');
						const texts = [...place.querySelectorAll<HTMLElement>('.t-li-t > *')].map((text) => [text, lines(text)] as const);
						place.classList.remove('is-counting');
						for (const [text, count] of texts) text.style.setProperty('--t-lines', String(count));
						const counted = texts[0][1];
						const box = place.getBoundingClientRect();
						const undo = place.querySelector('.t-removed-undo')!.getBoundingClientRect();
						const small = place.querySelector('.t-li-t > small');
						return {
							line: line.getBoundingClientRect().height,
							place: box.height,
							background: getComputedStyle(place).backgroundColor,
							undoRight: box.right - undo.right,
							undoMiddle: (undo.top + undo.bottom) / 2 - (box.top + box.bottom) / 2,
							textToUndo: undo.left - place.querySelector('.t-li-b')!.getBoundingClientRect().right,
							price: getComputedStyle(place.querySelector('.t-li-p')!).display,
							nameLines: [lines(line.querySelector('.t-li-t > span')!), counted, lines(place.querySelector('.t-li-t > span')!)],
							smallLines: small ? [lines(line.querySelector('.t-li-t > small')!), lines(small)] : [1, 1],
							thumb: [line.querySelector('.t-img')!.getBoundingClientRect().top - line.getBoundingClientRect().top, place.querySelector('.t-img')!.getBoundingClientRect().top - box.top]
						};
					})
				);
				// The long name and the long detail really take more than one line in their line
				expect(read[2].nameLines[0]).toBeGreaterThan(1);
				expect(read[2].smallLines[0]).toBeGreaterThan(1);
				for (const one of read) {
					expect(Math.abs(one.place - one.line)).toBeLessThanOrEqual(0.5);
					expect(one.background).toBe('rgba(0, 0, 0, 0)');
					expect(one.undoRight).toBe(16);
					expect(Math.abs(one.undoMiddle)).toBeLessThanOrEqual(0.5);
					expect(one.textToUndo).toBe(12);
					expect(one.price).toBe('none');
					expect(new Set(one.nameLines).size).toBe(1);
					expect(one.smallLines[1]).toBe(one.smallLines[0]);
					expect(one.thumb[1]).toBe(one.thumb[0]);
				}
			} finally {
				await page.close();
			}
		});
	});
}
