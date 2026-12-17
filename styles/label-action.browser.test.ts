import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The label line of a field, the action on it, its letters and the field under it. */
const read = (id: string) => {
	const field = document.getElementById(id)!;
	const row = field.querySelector('.t-label-row') ?? field.querySelector('.t-label')!;
	const label = field.querySelector('.t-label')!.getBoundingClientRect();
	const control = (field.querySelector('.t-range') ?? field.querySelector('.t-input'))!.getBoundingClientRect();
	const action = field.querySelector('.t-label-row > .t-btn');
	const box = action?.getBoundingClientRect();
	const letters = (() => {
		if (!action) return undefined;
		const range = document.createRange();
		range.selectNodeContents(action.firstChild!);
		return range.getBoundingClientRect();
	})();
	return {
		row: row.getBoundingClientRect().height,
		label: { left: label.left, top: label.top, middle: label.top + label.height / 2 },
		control: { left: control.left, right: control.right, top: control.top, width: control.width },
		field: field.getBoundingClientRect().width,
		action: box && { right: box.right, top: box.top, bottom: box.bottom, height: box.height, width: box.width, lettersMiddle: letters!.top + letters!.height / 2 }
	};
};

for (const theme of behaviorThemes) {
	for (const width of [390, 320]) {
		describe(`an action on the line of the label of a field, at ${width} (${theme})`, () => {
			it('puts the label at the left and the whole box of the action at the right edge of the field, with its letters centered on the label', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(Math.abs(one.label.left - one.control.left), id).toBeLessThanOrEqual(0.5);
						expect(Math.abs(one.action!.right - one.control.right), id).toBeLessThanOrEqual(0.5);
						expect(Math.abs(one.action!.lettersMiddle - one.label.middle), id).toBeLessThanOrEqual(1);
					}
				} finally {
					await page.close();
				}
			});

			it('keeps the label line as tall as without the action, moves the field 4 lower and keeps its whole width', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					const plain = await page.raw.evaluate(read, 'plain');
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(one.row, id).toBe(plain.row);
						expect(one.control.top - one.label.top, id).toBe(plain.control.top - plain.label.top + 4);
						expect(one.control.width, id).toBe(one.field);
					}
				} finally {
					await page.close();
				}
			});

			it('gives the action the height of a tertiary of 36, centered on its label, 4 above its field', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(one.action!.height, id).toBe(36);
						expect(Math.abs((one.action!.top + one.action!.bottom) / 2 - one.label.middle), id).toBeLessThanOrEqual(1);
						expect(one.control.top - one.action!.bottom, id).toBe(4);
					}
				} finally {
					await page.close();
				}
			});

			it('paints the background of the action on hover over its whole box, as a tertiary, centered on its letters and 4 above its field', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate((id) => {
							const button = document.querySelector(`#${id} .t-label-row > .t-btn`) as HTMLElement;
							button.classList.add('is-hover');
							const style = getComputedStyle(button);
							const box = button.getBoundingClientRect();
							const range = document.createRange();
							range.selectNodeContents(button.firstChild!);
							const letters = range.getBoundingClientRect();
							const control = document.querySelector(`#${id} .t-range, #${id} .t-input`)!.getBoundingClientRect();
							return { painted: style.backgroundColor !== 'rgba(0, 0, 0, 0)', clip: style.backgroundClip, top: box.top, bottom: box.bottom, letters: letters.top + letters.height / 2, control: control.top };
						}, id);
						expect(one.painted, id).toBe(true);
						expect(Math.abs((one.top + one.bottom) / 2 - one.letters), id).toBeLessThanOrEqual(1);
						expect(one.clip, id).toBe('border-box');
						expect(one.control - one.bottom, id).toBe(4);
					}
				} finally {
					await page.close();
				}
			});

			it('rings the whole box of the action when the keyboard reaches it', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					const expected = await page.raw.evaluate(() => {
						const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
						probe.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px';
						const style = getComputedStyle(probe);
						const ring = [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' ');
						probe.remove();
						return ring;
					});
					for (const id of ['single', 'range']) {
						await page.raw.focus(`#${id} .t-label-row > .t-btn`);
						await page.raw.keyboard.press('Shift');
						const one = await page.raw.evaluate((id) => {
							const button = document.querySelector(`#${id} .t-label-row > .t-btn`) as HTMLElement;
							const style = getComputedStyle(button);
							return { focused: button.matches(':focus-visible'), ring: [style.outlineStyle, style.outlineWidth, style.outlineOffset, style.outlineColor].join(' '), height: button.getBoundingClientRect().height };
						}, id);
						expect(one.focused, id).toBe(true);
						expect(one.ring, id).toBe(expected);
						expect(one.height, id).toBe(36);
					}
				} finally {
					await page.close();
				}
			});
		});
	}
}
