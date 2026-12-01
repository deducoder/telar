import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('MultiChoice in a real browser', () => {
	it('shows the chosen names and the count in one two-line row, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('MultiChoiceFixture', { theme });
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
		const page = await openFixture('MultiChoiceFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-choice').first().waitFor();
			expect(await page.raw.locator('.t-sheet label.t-choice').count()).toBe(9);
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(2);
			await page.raw.locator('.t-sheet label.t-choice').nth(6).tap();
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
		const page = await openFixture('MultiChoiceFixture', { touch: true });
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
		const page = await openFixture('MultiChoiceFixture');
		try {
			await page.raw.focus('.t-dl-row');
			await page.raw.keyboard.press(key);
			await page.raw.locator('.t-sheet label.t-choice').first().waitFor();
			await page.raw.waitForTimeout(400);
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			expect(await page.raw.locator('.t-sheet input:checked').count()).toBe(2);
		} finally {
			await page.close();
		}
	});

	it('shows plain choice rows with six options', async () => {
		const page = await openFixture('MultiChoiceFixture', { props: { count: '6' } });
		try {
			expect(await page.raw.locator('label.t-choice').count()).toBe(6);
			expect(await page.raw.locator('.t-dl-row').count()).toBe(0);
			const row = await page.rect('label.t-choice');
			expect(row.height).toBeGreaterThanOrEqual(52);
		} finally {
			await page.close();
		}
	});
});

const inSection = () => document.querySelector('.t-sheet-head h4')?.textContent === 'Categories';
const inSheet = () => document.querySelector('.t-sheet-head h4')?.textContent === 'Item';

describe('the section of a MultiChoice inside a sheet', () => {
	it('shows in the frame of the sheet, answers to a finger on an option and on its check, and goes back to the sheet with what was chosen', async () => {
		const page = await openFixture('SheetNestedFixture', { touch: true, width: 360, height: 760 });
		try {
			const sheet = page.raw.locator('.t-sheet');
			const before = (await sheet.boundingBox())!;
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.waitForFunction(inSection);
			await page.raw.waitForTimeout(600);
			expect(await page.raw.locator('.t-sheet').count()).toBe(1);
			const box = (await sheet.boundingBox())!;
			expect(box).toEqual(before);
			expect(box.x).toBe(0);
			expect(box.width).toBe(360);
			expect(box.y).toBe(24);
			expect(box.y + box.height).toBe(760);
			const option = sheet.locator('label.t-choice').nth(6);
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

describe('the section of a MultiChoice, taken to the frame of its sheet', () => {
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

describe('going back from the section of a MultiChoice', () => {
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
	it('does not run the submit of the form of the page that holds the MultiChoice', async () => {
		const page = await openFixture('PageFormChoiceFixture', { touch: true });
		try {
			await page.raw.locator('.t-dl-row').tap();
			await page.raw.locator('.t-sheet label.t-choice').first().waitFor();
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
			await page.raw.focus('#inner');
			await page.raw.keyboard.press('Enter');
			expect(await page.evaluate<number>(`window.__inner`)).toBe(1);
			expect(await page.evaluate<number>(`window.__saved`)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
