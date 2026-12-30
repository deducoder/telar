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

	it('goes back to the action that had the focus when the buttons that were gathered come back', async () => {
		const page = await openFixture('AppBarFixture', { width: 390, height: 844, props: { sticky: 'yes', back: 'yes', lines: '40', title: LONG, acts: '3' } });
		const go = (to: number) => page.raw.evaluate((to) => document.scrollingElement!.scrollTo(0, to), to);
		const focused = () => page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'));
		try {
			for (const name of ['Crear elemento', 'Buscar', 'Compartir']) {
				await page.raw.getByRole('button', { name }).evaluate((one: HTMLElement) => one.focus({ preventScroll: true }));
				await go(500);
				await expect.poll(focused).toBe('Más opciones');
				await go(0);
				await expect.poll(focused).toBe(name);
			}
		} finally {
			await page.close();
		}
	});

	for (const width of [390, 1280])
		it(`does not bring back open the menu that was open when its actions left, at ${width}`, async () => {
			const page = await openFixture('AppBarFixture', { width, height: 844, props: { sticky: 'yes', back: 'yes', lines: '40', title: 'Elementos por entregar hoy', acts: '4' } });
			const change = (acts: string) => page.raw.evaluate((acts) => (window as unknown as { change: (next: object) => void }).change({ acts }), acts);
			await more(page).click();
			await page.raw.getByRole('menu').waitFor();
			await change('2');
			await page.settled();
			await change('4');
			await page.settled();
			expect(await page.raw.getByRole('menu').count()).toBe(0);
			expect(await more(page).getAttribute('aria-expanded')).toBe('false');
			await page.close();
		});

	it('gathers its buttons, and leaves nothing behind, where the browser has no spring', async () => {
		const page = await openFixture('AppBarFixture', { width: 390, height: 844, props: { sticky: 'yes', back: 'yes', lines: '40', title: LONG, acts: '2' } });
		// Safari before 17.2 refuses `linear()`
		await page.raw.evaluate(() => {
			const refuse = (options: unknown) => {
				if (String((options as KeyframeAnimationOptions)?.easing).startsWith('linear(')) throw new TypeError('Invalid easing');
			};
			const animate = Element.prototype.animate;
			Element.prototype.animate = function (frames, options) {
				refuse(options);
				return animate.call(this, frames, options);
			};
			window.KeyframeEffect = new Proxy(KeyframeEffect, { construct: (one, all) => (refuse(all[2]), Reflect.construct(one, all)) });
		});
		await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 500));
		await more(page).waitFor();
		await expect.poll(() => page.raw.locator('.t-appbar-turn').count()).toBe(0);
		await page.close();
	});

	it('keeps in sight the option that takes the focus in a menu that scrolls in its box', async () => {
		const page = await openFixture('AppBarFixture', { width: 640, height: 186, props: { sticky: 'yes', back: 'yes', lines: '40', acts: '5' } });
		await more(page).click();
		await page.raw.getByRole('menu').waitFor();
		await page.settled();
		expect(await page.raw.locator('.t-appbar .t-menu:has(:focus)').getAttribute('class')).toContain('is-tall');
		await page.raw.keyboard.press('End');
		for (let at = 0; at < 2; at++) {
			await page.raw.keyboard.press('ArrowUp');
			await page.settled();
			const [option, box] = await page.raw.evaluate(() => [document.activeElement!, document.activeElement!.closest('.t-menu')!].map((one) => one.getBoundingClientRect().top));
			expect(option).toBeGreaterThanOrEqual(box);
		}
		await page.close();
	});
});
