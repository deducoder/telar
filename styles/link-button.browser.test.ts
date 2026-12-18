import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** What Safari of an iPhone paints on a link held and scrolled goes away only with both of these off, checked on an iPhone. */
const off = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) =>
	page.raw.locator(selector).evaluate((element) => ({
		drag: getComputedStyle(element).getPropertyValue('-webkit-user-drag') === 'none',
		// Neither Chromium nor the WebKit of Playwright on Linux knows `-webkit-touch-callout` (only iOS does) and both drop it,
		// so what is checked is that a rule of the stylesheet the page loaded turns it off and matches the element
		callout: [...document.querySelectorAll('style')].some((style) =>
			[...(style.textContent ?? '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(
				([, rule, body]) => /(^|;)\s*-webkit-touch-callout\s*:\s*none/.test(body) && element.matches(rule.trim())
			)
		)
	}));

describe.each(behaviorThemes)('a link with the shape of a button in %s', (theme) => {
	it('turns off what iOS paints on it when it is held and scrolled, so only its pill shows', async () => {
		const page = await openFixture('LinkButtonFixture', { theme, width: 390, height: 700, touch: true });
		try {
			for (const one of ['#link-text', '#link-primary', '#link-icon']) expect(await off(page, one), one).toEqual({ drag: true, callout: true });
		} finally {
			await page.close();
		}
	});

	it('leaves buttons as they were, holds a row, also one that leaves the app, or a text link of the app without its plate, and leaves a text link that leaves the app as it was', async () => {
		const page = await openFixture('LinkButtonFixture', { theme, width: 390, height: 700, touch: true });
		try {
			for (const one of ['#button', '#icon-button', '#text-link-out']) expect(await off(page, one), one).toEqual({ drag: false, callout: false });
			// On a touch screen Safari lifts a link that can be dragged, so a row is held without that plate too
			for (const one of ['#row', '#row-out', '#text-link', '#plain']) expect(await off(page, one), one).toEqual({ drag: true, callout: true });
		} finally {
			await page.close();
		}
	});

	it('still lets a row or a text link of the app be dragged with a mouse to another tab', async () => {
		const page = await openFixture('LinkButtonFixture', { theme, width: 390, height: 700 });
		try {
			for (const one of ['#row', '#row-out', '#text-link', '#plain']) expect((await off(page, one)).drag, one).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('still goes where it points when it is tapped', async () => {
		const page = await openFixture('LinkButtonFixture', { theme, width: 390, height: 700, touch: true });
		try {
			for (const one of ['link-text', 'link-icon']) {
				await page.raw.tap(`#${one}`);
				await expect.poll(() => page.raw.evaluate(() => location.hash)).toBe(`#${one}`);
			}
		} finally {
			await page.close();
		}
	});
});
