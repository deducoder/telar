import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** All that makes a link look as it does, and what its focus paints behind it. */
const LOOK = ['color', 'textDecorationLine', 'textDecorationColor', 'textDecorationThickness', 'textUnderlineOffset', 'fontFamily', 'fontSize', 'lineHeight', 'fontWeight', 'outlineStyle', 'outlineColor', 'outlineWidth', 'cursor'];
const look = (page: FixturePage, selector: string) =>
	page.raw.locator(selector).evaluate((one, names) => {
		const pick = (style: CSSStyleDeclaration, all: string[]) => Object.fromEntries(all.map((name) => [name, style[name as 'color']]));
		return { ...pick(getComputedStyle(one), names), behind: pick(getComputedStyle(one, '::before'), ['content', 'backgroundColor', 'height', 'left', 'right', 'borderTopLeftRadius']) };
	}, LOOK);
/** What a color of the stylesheet is in this page. */
const paint = (page: FixturePage, color: string) =>
	page.raw.evaluate((color) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = color;
		const now = getComputedStyle(probe).color;
		probe.remove();
		return now;
	}, color);

/** Reaches it with the keyboard, as a person does: WebKit shows no focus that a script gives after the mouse. */
async function tabTo(page: FixturePage, selector: string): Promise<void> {
	await page.raw.mouse.move(0, 0);
	await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
	for (let i = 0; i < 12; i++) {
		await page.raw.keyboard.press('Tab');
		if (await page.raw.locator(selector).evaluate((one) => one === document.activeElement)) return;
	}
	throw new Error(`Tab does not reach ${selector}`);
}

const themes = ['light', 'dark'] as const;

describe.each(themes)('Link alone in %s', (theme) => {
	it('has no line until it is pointed at, looks as the class and is touched in 44', async () => {
		const page = await openFixture('LinkFixture', { theme, width: 390, touch: true });
		try {
			expect(await look(page, '#alone')).toMatchObject({ color: await paint(page, 'var(--accent)'), textDecorationColor: await paint(page, 'transparent') });
			expect(await look(page, '#alone')).toEqual(await look(page, '#class'));
			const box = await page.rect('#alone');
			expect(box.height).toBe(44);
			// It answers from its first pixel to its last one
			for (const y of [box.top + 1, box.bottom - 1]) await page.raw.touchscreen.tap(box.left + box.width / 2, y);
			expect(await page.attribute('.telar', 'data-touched')).toBe('2');
			expect(box.width).toBe((await page.rect('#class')).width);
		} finally {
			await page.close();
		}
	});

	it('is pointed at, pressed and focused as the class, with its line', async () => {
		const page = await openFixture('LinkFixture', { theme });
		try {
			const accent = await paint(page, 'var(--accent)');
			const each = async (state: (one: string) => Promise<unknown>, after: () => Promise<unknown> = async () => {}) => {
				const [mine, its] = [[], []] as Awaited<ReturnType<typeof look>>[][];
				for (const [one, into] of [['#alone', mine], ['#class', its]] as const) {
					await state(one);
					await page.settled();
					into.push(await look(page, one));
					await after();
				}
				expect(mine).toEqual(its);
				expect(mine[0]).toMatchObject({ color: accent, textDecorationColor: accent });
				return mine[0];
			};
			await each((one) => page.raw.hover(one));
			await each(async (one) => (await page.raw.hover(one), await page.raw.mouse.down()), () => page.raw.mouse.up());
			const focused = await each((one) => tabTo(page, one));
			expect(focused.behind).toMatchObject({ content: '""', backgroundColor: await paint(page, 'var(--accent-tint)'), height: '30px' });
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit')('shows its focus with forced colors', async () => {
		const page = await openFixture('LinkFixture', { theme, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: theme }) });
		try {
			expect(await page.style('#alone', ['outlineStyle'])).toEqual({ outlineStyle: 'none' });
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('alone');
			expect(await page.style('#alone', ['outlineStyle', 'outlineWidth', 'outlineColor', 'textDecorationLine'])).toEqual({ outlineStyle: 'solid', outlineWidth: '2px', outlineColor: await paint(page, 'Highlight'), textDecorationLine: 'underline' });
		} finally {
			await page.close();
		}
	});
});

describe('Link', () => {
	it('goes where it says, also with the keyboard, and keeps every other attribute of a link', async () => {
		const page = await openFixture('LinkFixture');
		try {
			const passed = page.raw.getByRole('link', { name: 'Ayuda, en otra pestaña' });
			expect(await passed.evaluate((one) => Object.fromEntries([...one.attributes].map(({ name, value }) => [name, value])))).toMatchObject({ href: 'https://example.com/ayuda', target: '_blank', rel: 'noopener', 'data-hold': 'menu' });
			expect(await page.variable('#passed', '--t-hold')).toBe('');
			expect(await page.variable('#alone', '--t-hold')).toBe('none');
			await page.raw.focus('#alone');
			await page.raw.keyboard.press('Enter');
			expect(await page.attribute('.telar', 'data-touched')).toBe('1');
		} finally {
			await page.close();
		}
	});
});
