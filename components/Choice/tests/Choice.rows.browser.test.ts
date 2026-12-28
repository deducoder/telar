import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

// The control at the end of a row: several options at once take a square and one of them a circle, and the rest of the row is the same
const KINDS = [
	{ kind: 'several', one: '', control: 't-check', role: 'checkbox', before: 'v2,v5', after: 'v1,v2,v5' },
	{ kind: 'one', one: 'true', control: 't-radio', role: 'radio', before: 'v2', after: 'v1' }
] as const;

describe('the rows of a Choice', () => {
	it('shows the chosen names and the count in one two-line row, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('ChoiceRowsFixture', { theme });
			try {
				expect(await page.raw.locator('.t-dl-row b').textContent(), theme).toBe('Dos, Cinco');
				expect(await page.raw.locator('.t-dl-row small').textContent(), theme).toBe('2 of 9');
				const row = await page.rect('.t-dl-row');
				expect(row.height, theme).toBeGreaterThanOrEqual(44);
			} finally {
				await page.close();
			}
		}
	});

	it('opens a section with the nine options, takes a new choice and comes back with Done', async () => {
		const page = await openFixture('ChoiceRowsFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-line').first().waitFor();
			expect(await page.raw.locator('.t-sheet .t-group[role="group"] > label.t-line:has(> input.t-check:last-child)').count()).toBe(9);
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(2);
			await page.raw.locator('.t-sheet label.t-line').nth(6).tap();
			expect(await page.raw.locator('#value').textContent()).toBe('v2,v5,v7');
			await page.raw.getByRole('button', { name: 'Done' }).tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.raw.locator('.t-dl-row b').textContent()).toBe('Dos, Cinco, Siete');
			expect(await page.raw.locator('.t-dl-row small').textContent()).toBe('3 of 9');
		} finally {
			await page.close();
		}
	});

	it('draws its summary as a button that looks like any link row', async () => {
		const page = await openFixture('ChoiceRowsFixture', { touch: true });
		try {
			const [button, link] = await page.raw.locator('.t-dl-row').evaluate((row) => {
				const look = (element: Element) => {
					const style = getComputedStyle(element);
					const box = element.getBoundingClientRect();
					const names = ['display', 'color', 'font', 'padding', 'margin', 'borderTopWidth', 'borderRadius', 'backgroundColor', 'backgroundImage', 'textAlign', 'letterSpacing'] as const;
					const name = element.querySelector('b')!.getBoundingClientRect();
					return { ...Object.fromEntries(names.map((one) => [one, style[one]])), box: [box.x, box.width, box.height], text: [name.x - box.x, name.y - box.y] };
				};
				const drawn = look(row);
				// A link reads `auto` in WebKit and still shows the hand, so the hand is asked of the button alone
				const kind = [row.tagName, row.getAttribute('type'), getComputedStyle(row).cursor];
				const link = document.createElement('a');
				link.href = '#';
				link.className = row.className;
				link.innerHTML = row.innerHTML;
				row.replaceWith(link);
				const as = look(link);
				link.replaceWith(row);
				return [{ ...drawn, kind }, as];
			});
			const { kind, ...drawn } = button as typeof button & { kind: unknown };
			expect(kind).toEqual(['BUTTON', 'button', 'pointer']);
			expect(drawn).toEqual(link);
		} finally {
			await page.close();
		}
	});

	it.each(['Enter', 'Space'])('opens its section with %s from the keyboard', async (key) => {
		const page = await openFixture('ChoiceRowsFixture');
		try {
			await page.raw.focus('.t-dl-row');
			await page.raw.keyboard.press(key);
			await page.raw.locator('.t-sheet label.t-line').first().waitFor();
			await page.settled();
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(2);
		} finally {
			await page.close();
		}
	});

	it.each(KINDS)('shows six options as rows of one group, the control of $kind on the right of the name and a line between rows, in light and dark', async ({ one, control }) => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('ChoiceRowsFixture', { theme, props: { count: '6', one } });
			try {
				expect(await page.raw.locator('.t-group > label.t-line').count(), theme).toBe(6);
				expect(await page.raw.locator('.t-dl-row').count(), theme).toBe(0);
				const rows = await page.raw.locator('.t-group > label.t-line').evaluateAll((all) =>
					all.map((row) => {
						const box = row.getBoundingClientRect();
						const name = row.querySelector('span')!.getBoundingClientRect();
						const input = row.querySelector('input')!;
						const check = input.getBoundingClientRect();
						return { height: box.height, control: input.className, last: input === row.lastElementChild, checkRight: check.left >= name.right, checkAtEnd: Math.round(box.right - check.right), line: getComputedStyle(row).backgroundImage !== 'none' };
					})
				);
				for (const [i, row] of rows.entries()) {
					expect(row.height, `${theme} ${i}`).toBeGreaterThanOrEqual(48);
					expect([row.control, row.last], `${theme} ${i}`).toEqual([control, true]);
					expect(row.checkRight, `${theme} ${i}`).toBe(true);
					expect(row.checkAtEnd, `${theme} ${i}`).toBe(8);
					expect(row.line, `${theme} ${i}`).toBe(i > 0);
				}
			} finally {
				await page.close();
			}
		}
	});

	it.each(KINDS)('changes an option of $kind with a tap anywhere on its row, and draws the shape of a link row while its row is under the finger or the pointer', async ({ one, after }) => {
		const page = await openFixture('ChoiceRowsFixture', { touch: true, props: { count: '6', one } });
		try {
			const at = (await page.raw.locator('label.t-line').first().boundingBox())!;
			await page.raw.touchscreen.tap(at.x + at.width * 0.6, at.y + at.height / 2);
			expect(await page.raw.locator('#value').textContent()).toBe(after);
			const looks = await page.raw.locator('.t-group').evaluate(async (group) => {
				const [row, next] = [...group.querySelectorAll<HTMLElement>(':scope > label.t-line')].slice(1, 3);
				const tint = (share: number) => {
					const probe = document.createElement('i');
					probe.style.backgroundColor = `color-mix(in srgb, var(--text) ${share}%, transparent)`;
					group.append(probe);
					const color = getComputedStyle(probe).backgroundColor;
					probe.remove();
					return color;
				};
				const radius = getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--radius-photo').trim();
				// The color is read once its transition ends, as the person sees it
				const look = async (state: string) => {
					row.classList.add(state);
					getComputedStyle(row).backgroundColor;
					await Promise.all(row.getAnimations().map((animation) => animation.finished));
					const style = getComputedStyle(row);
					const result = { background: style.backgroundColor, radius: style.borderTopLeftRadius, line: style.backgroundImage, nextLine: getComputedStyle(next).backgroundImage };
					row.classList.remove(state);
					return result;
				};
				return { cursor: getComputedStyle(row).cursor, hover: await look('is-hover'), active: await look('is-active'), tints: [tint(6), tint(12)], radius };
			});
			expect(looks.cursor).toBe('pointer');
			expect(looks.hover).toEqual({ background: looks.tints[0], radius: looks.radius, line: 'none', nextLine: 'none' });
			expect(looks.active).toEqual({ background: looks.tints[1], radius: looks.radius, line: 'none', nextLine: 'none' });
		} finally {
			await page.close();
		}
	});

	it.each(KINDS)('shows the detail of an option of $kind as a second line under its name, both from the same left edge', async ({ one, role }) => {
		const page = await openFixture('ChoiceRowsFixture', { props: { count: '3', detail: 'Elige hasta dos', one } });
		try {
			const [name, detail] = await page.raw.locator('label.t-line').first().evaluate((row) => {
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
			// A screen reader says the name and its second line as two words, not one run together
			expect(await page.raw.getByRole(role, { name: 'Uno Elige hasta dos', exact: true }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it.each(KINDS)('turns off the row of an option of $kind that cannot be chosen: muted, with no hand and no pressed shape, a tap leaves it as it was and its second line says why', async ({ one, before }) => {
		const page = await openFixture('ChoiceRowsFixture', { touch: true, props: { count: '3', detail: 'Ya tienes 8', off: 'true', one } });
		try {
			const row = page.raw.locator('label.t-line').first();
			// A finger, not the locator, which waits for a label whose control is disabled
			const at = (await row.boundingBox())!;
			await page.raw.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
			expect(await page.raw.locator('#value').textContent()).toBe(before);
			expect(await row.locator('input').isChecked()).toBe(false);
			expect(await row.locator('small').textContent()).toBe('Ya tienes 8');
			const look = await row.evaluate(async (row) => {
				const muted = getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--text-muted').trim();
				const probe = document.createElement('i');
				probe.style.color = muted;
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

	it.each(KINDS)('rings the whole row, and not its control alone, when the keyboard reaches an option of $kind', async ({ one, control }) => {
		const page = await openFixture('ChoiceRowsFixture', { props: { count: '3', one } });
		try {
			await page.raw.keyboard.press('Tab');
			const look = await page.raw.evaluate(() => {
				const check = document.activeElement as HTMLElement;
				const row = check.closest('label')!;
				const probe = document.createElement('i');
				probe.style.boxShadow = 'inset 0 0 0 1.5px var(--line-strong)';
				row.append(probe);
				const ring = getComputedStyle(probe).boxShadow;
				probe.remove();
				return { focused: check.className, row: getComputedStyle(row).boxShadow, ring, outline: getComputedStyle(check).outlineStyle };
			});
			expect(look.focused.split(' ')).toContain(control);
			expect(look.row).toBe(look.ring);
			expect(look.outline).toBe('none');
		} finally {
			await page.close();
		}
	});
});

const inSection = () => document.querySelector('.t-sheet-head h4')?.textContent === 'Categories';
const inSheet = () => document.querySelector('.t-sheet-head h4')?.textContent === 'Item';

describe('the section of a Choice inside a sheet', () => {
	it('shows in the frame of the sheet, answers to a finger on an option and on its check, and goes back to the sheet with what was chosen', async () => {
		const page = await openFixture('SheetNestedFixture', { touch: true, width: 360, height: 760 });
		try {
			const sheet = page.raw.locator('.t-sheet');
			const before = (await sheet.boundingBox())!;
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(inSection);
			await page.settled();
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			const box = (await sheet.boundingBox())!;
			expect(box).toEqual(before);
			expect(box.x).toBe(0);
			expect(box.width).toBe(360);
			expect(box.y).toBe(24);
			expect(box.y + box.height).toBe(760);
			const option = sheet.locator('label.t-line').nth(6);
			const done = page.raw.getByRole('button', { name: 'Done' });
			for (const target of [option, done]) {
				const at = (await target.boundingBox())!;
				const hit = await page.raw.evaluate(
					([x, y]) => document.elementFromPoint(x, y)?.closest('.t-sheet')?.getAttribute('aria-label'),
					[at.x + at.width / 2, at.y + at.height / 2]
				);
				expect(hit).toBeTruthy();
			}
			const at = (await option.boundingBox())!;
			await page.raw.touchscreen.tap(at.x + at.width / 2, at.y + at.height / 2);
			expect(await sheet.locator('input:checked').count()).toBe(2);
			const check = (await done.boundingBox())!;
			await page.raw.touchscreen.tap(check.x + check.width / 2, check.y + check.height / 2);
			await page.raw.waitForFunction(inSheet);
			expect(await page.raw.locator('.t-dl-row b').textContent()).toBe('Dos, Siete');
			expect(await page.raw.locator('.t-dl-row small').textContent()).toBe('2 of 9');
			expect(await page.evaluate<number>(`window.__saved`)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('the section of a Choice, taken to the frame of its sheet', () => {
	it('keeps the theme of the page', async () => {
		const page = await openFixture('SheetNestedFixture', { touch: true, width: 360, height: 760, theme: 'dark' });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(inSection);
			const sheet = page.raw.locator('.t-sheet');
			expect(await sheet.evaluate((el) => el.closest('.telar')?.getAttribute('data-theme'))).toBe('dark');
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('going back from the section of a Choice', () => {
	it('gives the focus back to its row', async () => {
		const page = await openFixture('SheetNestedFixture', { touch: true, width: 360, height: 760 });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(inSection);
			await page.raw.getByRole('button', { name: 'Regresar' }).click();
			await page.raw.waitForFunction(inSheet);
			expect(await page.raw.evaluate(() => document.activeElement?.className)).toContain('t-dl-row');
		} finally {
			await page.close();
		}
	});
});

describe('the check of a section inside a form', () => {
	it('does not run the submit of the form of the page that holds the Choice', async () => {
		const page = await openFixture('PageFormChoiceFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-line').first().waitFor();
			await page.raw.getByRole('button', { name: 'Done' }).tap();
			await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			expect(await page.evaluate<number>(`window.__page`)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('does not run the submit of the sheet it sits in, and that sheet still saves with its own check', async () => {
		const page = await openFixture('SheetNestedFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(inSection);
			await page.raw.getByRole('button', { name: 'Done' }).tap();
			await page.raw.waitForFunction(inSheet);
			expect(await page.evaluate<number>(`window.__saved`)).toBe(0);
			await page.raw.getByRole('button', { name: 'Save' }).tap();
			expect(await page.evaluate<number>(`window.__saved`)).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('does not run the submit of the sheet it sits in when Enter is pressed in a field of the section', async () => {
		const page = await openFixture('SheetNestedFixture', { width: 390, height: 760 });
		try {
			await page.raw.click('#own');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Own');
			await page.raw.locator('#inner').waitFor();
			await page.raw.focus('#inner');
			await page.raw.keyboard.press('Enter');
			expect(await page.evaluate<number>(`window.__inner`)).toBe(1);
			expect(await page.evaluate<number>(`window.__saved`)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
