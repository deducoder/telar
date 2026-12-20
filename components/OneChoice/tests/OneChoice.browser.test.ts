import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('OneChoice in a real browser', () => {
	it('shows six options as rows of one group, the circle on the right of the name and a line between rows, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('OneChoiceFixture', { theme, props: { count: '6' } });
			try {
				expect(await page.raw.locator('#one .t-group > label.t-line').count(), theme).toBe(6);
				expect(await page.raw.locator('#one .t-dl-row').count(), theme).toBe(0);
				const rows = await page.raw.locator('#one .t-group > label.t-line').evaluateAll((all) =>
					all.map((row) => {
						const box = row.getBoundingClientRect();
						const name = row.querySelector('span')!.getBoundingClientRect();
						const circle = row.querySelector('input')!;
						const at = circle.getBoundingClientRect();
						return { height: box.height, circle: circle.matches('.t-radio:last-child'), right: at.left >= name.right, atEnd: Math.round(box.right - at.right), line: getComputedStyle(row).backgroundImage !== 'none' };
					})
				);
				for (const [i, row] of rows.entries()) {
					expect(row.height, `${theme} ${i}`).toBeGreaterThanOrEqual(48);
					expect(row.circle, `${theme} ${i}`).toBe(true);
					expect(row.right, `${theme} ${i}`).toBe(true);
					expect(row.atEnd, `${theme} ${i}`).toBe(8);
					expect(row.line, `${theme} ${i}`).toBe(i > 0);
				}
				// The same air as the group of several options
				const pads = await page.raw.locator('#one .t-group').evaluate((group) => getComputedStyle(group).padding);
				expect(pads, theme).toBe('8px');
			} finally {
				await page.close();
			}
		}
	});

	it('chooses an option with a tap anywhere on its row, and the one that was chosen is not any more', async () => {
		const page = await openFixture('OneChoiceFixture', { touch: true, props: { count: '6' } });
		try {
			const row = page.raw.locator('#one label.t-line').nth(3);
			const at = (await row.boundingBox())!;
			await page.raw.touchscreen.tap(at.x + at.width * 0.6, at.y + at.height / 2);
			expect(await page.raw.locator('#value').textContent()).toBe('v4');
			expect(await page.raw.locator('#one input:checked').count()).toBe(1);
			expect(await row.locator('input').isChecked()).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('takes the shape of a row of several options under the finger or the pointer: the same air, the shade with its corners and no line on it or the next', async () => {
		const page = await openFixture('OneChoiceFixture', { props: { count: '6', pair: 'true' } });
		try {
			const look = (group: string) =>
				page.raw.locator(`${group} .t-group`).evaluate(async (group) => {
					const [row, next] = [...group.querySelectorAll<HTMLElement>(':scope > label.t-line')].slice(1, 3);
					const state = async (name: string) => {
						row.classList.add(name);
						getComputedStyle(row).backgroundColor;
						await Promise.all(row.getAnimations().map((animation) => animation.finished));
						const style = getComputedStyle(row);
						const result = { background: style.backgroundColor, radius: style.borderTopLeftRadius, line: style.backgroundImage, nextLine: getComputedStyle(next).backgroundImage, cursor: style.cursor };
						row.classList.remove(name);
						return result;
					};
					return { air: getComputedStyle(group).padding, hover: await state('is-hover'), active: await state('is-active') };
				});
			const one = await look('#one');
			expect(one).toEqual(await look('#several'));
			expect(one.hover.line).toBe('none');
			expect(one.hover.nextLine).toBe('none');
			expect(one.active.background).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('shows the detail of an option as a second line under its name, both from the same left edge', async () => {
		const page = await openFixture('OneChoiceFixture', { props: { count: '3', detail: 'Con envío' } });
		try {
			const [name, detail] = await page.raw.locator('#one label.t-line').first().evaluate((row) => {
				const span = row.querySelector('span')!;
				const box = (node: Node) => {
					const range = document.createRange();
					range.selectNodeContents(node);
					const rect = range.getBoundingClientRect();
					return { left: Math.round(rect.left), top: Math.round(rect.top), bottom: Math.round(rect.bottom) };
				};
				return [box(span.firstChild!), box(span.querySelector('small')!)];
			});
			expect(detail.left).toBe(name.left);
			expect(detail.top).toBeGreaterThanOrEqual(name.bottom);
			expect(await page.raw.getByRole('radio', { name: 'Uno Con envío', exact: true }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('turns off the row of an option that cannot be chosen: muted, with no pressed shape, a tap leaves it as it was and its second line says why', async () => {
		const page = await openFixture('OneChoiceFixture', { touch: true, props: { count: '3', detail: 'Agotado', off: 'true' } });
		try {
			const row = page.raw.locator('#one label.t-line').first();
			const at = (await row.boundingBox())!;
			await page.raw.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
			expect(await page.raw.locator('#value').textContent()).toBe('v2');
			expect(await row.locator('input').isChecked()).toBe(false);
			expect(await row.locator('small').textContent()).toBe('Agotado');
			const look = await row.evaluate(async (row) => {
				const probe = document.createElement('i');
				probe.style.color = 'var(--text-muted)';
				row.append(probe);
				const mutedColor = getComputedStyle(probe).color;
				probe.remove();
				row.classList.add('is-active');
				getComputedStyle(row).backgroundColor;
				await Promise.all(row.getAnimations().map((animation) => animation.finished));
				const style = getComputedStyle(row);
				return { color: style.color, mutedColor, cursor: style.cursor, background: style.backgroundColor };
			});
			expect(look.color).toBe(look.mutedColor);
			expect(look.cursor).toBe('default');
			expect(look.background).toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('rings the whole row, and not its circle alone, when the keyboard reaches an option', async () => {
		const page = await openFixture('OneChoiceFixture', { props: { count: '3' } });
		try {
			await page.raw.keyboard.press('Tab');
			const look = await page.raw.evaluate(() => {
				const circle = document.activeElement as HTMLElement;
				const row = circle.closest('label')!;
				const probe = document.createElement('i');
				probe.style.boxShadow = 'inset 0 0 0 1.5px var(--line-strong)';
				row.append(probe);
				const ring = getComputedStyle(probe).boxShadow;
				probe.remove();
				return { focused: circle.classList.contains('t-radio'), row: getComputedStyle(row).boxShadow, ring, outline: getComputedStyle(circle).outlineStyle };
			});
			expect(look.focused).toBe(true);
			expect(look.row).toBe(look.ring);
			expect(look.outline).toBe('none');
		} finally {
			await page.close();
		}
	});

	it('with more than six options opens its section with the same rows from its row, and the choice comes back to the row with Done', async () => {
		const page = await openFixture('OneChoiceFixture', { touch: true });
		try {
			expect(await page.raw.locator('#one .t-dl-row span').textContent()).toBe('Dos');
			await page.raw.locator('#one .t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-line').first().waitFor();
			expect(await page.raw.locator('.t-sheet .t-group[role="radiogroup"] > label.t-line:has(> input.t-radio:last-child)').count()).toBe(9);
			await page.raw.locator('.t-sheet label.t-line').nth(6).tap();
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(1);
			await page.raw.getByRole('button', { name: 'Done' }).tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.raw.locator('#value').textContent()).toBe('v7');
			expect(await page.raw.locator('#one .t-dl-row span').textContent()).toBe('Siete');
		} finally {
			await page.close();
		}
	});
});
