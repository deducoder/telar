import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The line an hr draws: its box, its color, and the box of what holds it. */
const lineOf = (page: FixturePage, within: string) =>
	page.raw.locator(`${within} hr`).evaluate((hr) => {
		const { x, y, width, height } = hr.getBoundingClientRect();
		const { borderTopColor, borderTopStyle, backgroundColor, marginTop, marginBottom } = getComputedStyle(hr);
		const holder = hr.parentElement!.getBoundingClientRect();
		const probe = hr.parentElement!.appendChild(document.createElement('i'));
		probe.style.color = 'var(--line)';
		const line = getComputedStyle(probe).color;
		probe.style.color = 'CanvasText';
		const canvasText = getComputedStyle(probe).color;
		probe.remove();
		const behind = getComputedStyle(hr.closest('.telar')!).backgroundColor;
		return { x: x - holder.x, y, width, height, holder: holder.width, color: borderTopColor, style: borderTopStyle, fill: backgroundColor, margin: [marginTop, marginBottom], line, canvasText, behind };
	});

for (const theme of ['light', 'dark'] as const) {
	describe(`Divider (${theme})`, () => {
		it('is a line of 1 px in --line, as wide as a block, a flex column and a grid, with no margin of its own', async () => {
			const page = await openFixture('DividerFixture', { theme });
			try {
				for (const within of ['#block', '#column', '#grid']) {
					const line = await lineOf(page, within);
					expect([line.x, line.width, line.height], within).toEqual([0, line.holder, 1]);
					expect([line.color, line.style, line.margin], within).toEqual([line.line, 'solid', ['0px', '0px']]);
					expect(line.color, within).not.toBe(line.behind);
				}
			} finally {
				await page.close();
			}
		});

		// WebKit does not force colors, though it says it does: as `styles/forced-colors.browser.test.ts`, Chromium only
		it.skipIf(currentEngine() === 'webkit')('keeps its line apart from the page with forced colors', async () => {
			const page = await openFixture('DividerFixture', { theme, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: theme }) });
			try {
				const line = await lineOf(page, '#block');
				expect([line.height, line.style]).toEqual([1, 'solid']);
				expect(line.color).toBe(line.canvasText);
				expect(line.color).not.toBe(line.behind);
			} finally {
				await page.close();
			}
		});
	});
}

describe('Divider in a menu', () => {
	/** The separator of a menu and the options over and under it, from the corner of the menu. */
	const measured = (page: FixturePage, menu: string) =>
		page.raw.locator(menu).evaluate((root) => {
			const at = root.getBoundingClientRect();
			const hr = root.querySelector('hr')!;
			const [line, over, under] = [hr, hr.previousElementSibling!, hr.nextElementSibling!].map((one) => one.getBoundingClientRect());
			const style = getComputedStyle(hr);
			return { left: line.left - at.left, right: at.right - line.right, height: line.height, over: line.top - over.bottom, under: under.top - line.bottom, color: style.borderTopColor, style: style.borderTopStyle, margin: [style.marginTop, style.marginBottom] };
		});

	// What the menu drew before it drew it with `Divider`: inside its 8 of padding and its 1 of border, 4 from each option
	const drawn = async (page: FixturePage) => ({ left: 9, right: 9, height: 1, over: 4, under: 4, color: (await lineOf(page, '#block')).line, style: 'solid', margin: ['4px', '4px'] });

	it('draws the separator of Menu with Divider, in the same place, width, height and color as before', async () => {
		const page = await openFixture('DividerFixture');
		try {
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
			expect(await measured(page, '[role="menu"]')).toEqual(await drawn(page));
			expect(await page.raw.locator('[role="menu"] hr').getAttribute('class')).toBe('t-divider');
		} finally {
			await page.close();
		}
	});

	it('draws the same for an hr a product writes by hand in a t-menu', async () => {
		const page = await openFixture('DividerFixture');
		try {
			expect(await measured(page, '#hand')).toEqual(await drawn(page));
		} finally {
			await page.close();
		}
	});
});
