import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** What each control answers when it is held: whether its text can be selected, and whether iOS would open its menu. */
const held = (page: Page, selector: string) =>
	page.raw.locator(selector).evaluateAll((controls) => {
		// Neither Chromium nor the WebKit of Playwright on Linux knows `-webkit-touch-callout` (only iOS does) and both drop it,
		// so what is checked is that a rule of the stylesheet the page loaded turns it off and matches the element
		const rules = [...document.querySelectorAll('style')].flatMap((style) =>
			[...(style.textContent ?? '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
				.filter(([, , body]) => /(^|;)\s*-webkit-touch-callout\s*:\s*none/.test(body))
				.map(([, selector]) => selector.trim())
		);
		return controls.map((control) => {
			const style = getComputedStyle(control);
			return {
				text: control.textContent!.trim(),
				select: style.userSelect || style.getPropertyValue('-webkit-user-select'),
				ios: rules.some((rule) => control.matches(rule))
			};
		});
	});

/** The text of the page that a selection of all of it takes: what is held as a control is left out. */
const selected = (page: Page) =>
	page.raw.evaluate(() => {
		const outside = document.createElement('p');
		outside.id = 'outside';
		outside.textContent = 'Un texto fuera de los controles.';
		document.querySelector('.telar')!.append(outside);
		getSelection()!.selectAllChildren(document.querySelector('.telar')!);
		return { text: getSelection()!.toString(), outside: getComputedStyle(outside).userSelect || getComputedStyle(outside).getPropertyValue('-webkit-user-select') };
	});

describe.each(behaviorThemes)('holding a pill or a segment in %s', (theme) => {
	it('selects no text of a pill, chosen or not, and opens no menu of text', async () => {
		const page = await openFixture('PillsFixture', { theme, props: { count: '3' } });
		try {
			const pills = await held(page, '.t-pill');
			expect(pills.some((one) => one.text === 'Hoy')).toBe(true);
			expect(pills.filter((one) => one.select !== 'none' || !one.ios)).toEqual([]);
			const all = await selected(page);
			expect(all.text).toContain('Un texto fuera de los controles.');
			expect(all.text).not.toContain('Mañana');
			expect(all.outside).not.toBe('none');
		} finally {
			await page.close();
		}
	});

	it('selects no text of an option of a segmented control, a button or a link', async () => {
		const page = await openFixture('SegPressedFixture', { theme });
		try {
			const options = await held(page, '.t-seg > :is(button, a)');
			expect(options.length).toBeGreaterThan(4);
			expect(options.filter((one) => one.select !== 'none' || !one.ios)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
