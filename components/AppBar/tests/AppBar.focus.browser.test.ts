import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const LONG = 'Elementos por entregar en el centro de la ciudad hoy';
const top = (page: FixturePage) => page.raw.evaluate(() => Math.round(document.scrollingElement!.scrollTop));
const scrolled = async () => {
	const page = await openFixture('AppBarFixture', { width: 390, height: 844, props: { sticky: 'yes', back: 'yes', lines: '40', title: LONG, acts: '3' } });
	await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 500));
	await page.settled();
	return page;
};
/** Pressed with the mouse where it is: `click` of Playwright moves the page by itself. */
const more = (page: FixturePage) => page.raw.getByRole('button', { name: 'Más opciones' });

describe('the focus in a sticky AppBar, which is in view wherever the page is', () => {
	it('keeps the page where it is when its menu closes with Escape', async () => {
		const page = await scrolled();
		const at = (await more(page).boundingBox())!;
		await page.raw.mouse.click(at.x + at.width / 2, at.y + at.height / 2);
		await page.raw.getByRole('menu').waitFor();
		await page.settled();
		const before = await top(page);
		await page.raw.keyboard.press('Escape');
		await page.raw.getByRole('menu').waitFor({ state: 'hidden' });
		await page.settled();
		expect(await more(page).evaluate((one) => one === document.activeElement)).toBe(true);
		expect({ before, after: await top(page) }).toEqual({ before: 500, after: 500 });
	});

	it('keeps the page where it is when the keyboard goes back to its buttons', async () => {
		const page = await scrolled();
		await more(page).evaluate((one: HTMLElement) => one.focus({ preventScroll: true }));
		await page.raw.keyboard.press('Shift+Tab');
		await page.settled();
		expect(await page.raw.evaluate(() => !!document.activeElement!.closest('.t-appbar'))).toBe(true);
		expect(await top(page)).toBe(500);
	});
});
