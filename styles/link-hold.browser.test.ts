import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** What each link of the fixture answers when it is held: the name of its case and whether its menu is off. */
const held = (page: Page, mark: 'data-control' | 'data-content') =>
	page.raw.locator(`[${mark}]`).evaluateAll((cases, attribute) => {
		// Neither Chromium nor the WebKit of Playwright on Linux knows `-webkit-touch-callout` (only iOS does) and both drop it,
		// so what is checked is that a rule of the stylesheet the page loaded turns it off and matches the element
		const rules = [...document.querySelectorAll('style')].flatMap((style) =>
			[...(style.textContent ?? '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)]
				.filter(([, , body]) => /(^|;)\s*-webkit-touch-callout\s*:\s*none/.test(body))
				.map(([, selector]) => selector.trim())
		);
		return cases.map((one) => {
			const link = one.querySelector('a')!;
			return {
				of: one.getAttribute(attribute)!,
				ios: rules.some((rule) => link.matches(rule)),
				// What telar/hold.js reads to stop the menu of a browser that has no such property
				read: getComputedStyle(link).getPropertyValue('--t-hold').trim() === 'none'
			};
		});
	}, mark);

describe.each(behaviorThemes)('holding a link in %s', (theme) => {
	const open = () => openFixture('HoldLinksFixture', { theme, width: 390, height: 700, touch: true });

	it('opens no menu on any link of the app, nor on a piece with a shape that leaves it', async () => {
		const page = await open();
		try {
			const all = await held(page, 'data-control');
			expect(all.length).toBeGreaterThan(35);
			expect(all.filter((one) => !one.ios || !one.read)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('keeps the menu only of a link of words that leaves the app', async () => {
		const page = await open();
		try {
			const all = await held(page, 'data-content');
			expect(all.length).toBeGreaterThan(7);
			expect(all.filter((one) => one.ios || one.read)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('changes only the link the product chose', async () => {
		const page = await open();
		try {
			expect(await page.variable('#tab-beside', '--t-hold')).toBe('none');
		} finally {
			await page.close();
		}
	});
});
