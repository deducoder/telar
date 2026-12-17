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
		label: { left: label.left, top: label.top },
		control: { left: control.left, right: control.right, top: control.top, width: control.width },
		field: field.getBoundingClientRect().width,
		action: box && { top: box.top, bottom: box.bottom, height: box.height, width: box.width, lettersEnd: letters!.right, lettersTop: letters!.top }
	};
};

for (const theme of behaviorThemes) {
	for (const width of [390, 320]) {
		describe(`an action on the line of the label of a field, at ${width} (${theme})`, () => {
			it('puts the label at the left and ends the letters of the action at the right edge of the field', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(Math.abs(one.label.left - one.control.left), id).toBeLessThanOrEqual(0.5);
						expect(Math.abs(one.action!.lettersEnd - one.control.right), id).toBeLessThanOrEqual(1);
					}
				} finally {
					await page.close();
				}
			});

			it('keeps the label line as tall as without the action, and the field its whole width', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					const plain = await page.raw.evaluate(read, 'plain');
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(one.row, id).toBe(plain.row);
						expect(one.control.top - one.label.top, id).toBe(plain.control.top - plain.label.top);
						expect(one.control.width, id).toBe(one.field);
					}
				} finally {
					await page.close();
				}
			});

			it('gives the action a touch area of 44 that never covers its field', async () => {
				const page = await openFixture('LabelActionFixture', { width, height: 900, theme });
				try {
					for (const id of ['single', 'range']) {
						const one = await page.raw.evaluate(read, id);
						expect(one.action!.height, id).toBeGreaterThanOrEqual(44);
						expect(one.action!.bottom, id).toBeLessThanOrEqual(one.control.top);
					}
				} finally {
					await page.close();
				}
			});
		});
	}
}
