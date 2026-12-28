import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

async function open(props: Record<string, string>, act: (page: FixturePage) => Promise<void>, touch = false) {
	const page = await openFixture('SelectLayerFixture', { width: touch ? 390 : 1280, height: 760, touch, props });
	try {
		await (touch ? page.raw.tap('#opener') : page.raw.click('#opener'));
		await page.raw.waitForSelector('[aria-modal="true"] #pick');
		await page.settled();
		await act(page);
	} finally {
		await page.close();
	}
}
const listed = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('#pick')!.matches(':open'));
const layer = (page: FixturePage) => page.raw.textContent('#open');
const active = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.id);
/** Waits for the list to be still: only the one of Telar gives a size to its rows. */
const still = (page: FixturePage) => page.raw.waitForFunction(() => !!document.querySelector<HTMLOptionElement>('#pick option:not([hidden])')!.offsetHeight && getComputedStyle(document.querySelector('#pick')!, '::picker(select)').opacity === '1');
const gone = (page: FixturePage) => page.raw.waitForFunction(() => !document.querySelector<HTMLOptionElement>('#pick option:not([hidden])')!.offsetHeight);

describe.each(['sheet', 'dialog'])('Select in a %s', (box) => {
	it('closes only its list with Escape, and the next one closes the layer', async () => {
		await open({ box }, async (page) => {
			await page.raw.focus('#pick');
			await page.raw.keyboard.press('Space');
			await still(page);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => listed(page)).toBe(false);
			await gone(page);
			expect([await layer(page), await active(page)]).toEqual(['true', 'pick']);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => layer(page)).toBe('false');
		});
	});

	it('closes only its list with a press on the veil, and the next one closes the layer', async () => {
		await open({ box }, async (page) => {
			await page.raw.click('#pick');
			await still(page);
			await page.raw.mouse.click(5, 5);
			await expect.poll(() => listed(page)).toBe(false);
			await gone(page);
			expect(await layer(page)).toBe('true');
			await page.raw.mouse.click(5, 5);
			await expect.poll(() => layer(page)).toBe('false');
		});
	});

	it('is the last stop of Tab, and the first one after it', async () => {
		await open({ box }, async (page) => {
			await page.raw.evaluate(() => {
				const all = [...document.querySelectorAll<HTMLElement>('[aria-modal="true"] :is(button,[tabindex="0"])')].filter((one) => !one.closest('select'));
				all[0].focus();
				all[0].dataset.first = '';
			});
			await page.raw.keyboard.press('Shift+Tab');
			expect(await active(page)).toBe('pick');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => (document.activeElement as HTMLElement).dataset.first)).toBe('');
		});
	});

	it('has a list that a finger scrolls, and that does not take the layer with it', async () => {
		await open({ box, rich: '1' }, async (page) => {
			await page.raw.tap('#pick');
			await still(page);
			const row = () => page.raw.evaluate(() => document.querySelector('#pick option:nth-of-type(3)')!.getBoundingClientRect().top);
			const before = await row();
			const at = await page.raw.locator('#pick option:nth-of-type(4)').evaluate((one) => { const box = one.getBoundingClientRect(); return { x: box.left + 60, y: box.top + 20 }; });
			let touch = await page.finger();
			await touch.down(at);
			for (let step = 1; step <= 8; step++) await touch.move({ x: at.x, y: at.y - step * 10 });
			await touch.up();
			// Only Chromium scrolls with the finger of a test
			if (page.engine === 'chromium') await expect.poll(async () => before - (await row())).toBeGreaterThan(30);
			touch = await page.finger();
			await touch.down({ x: at.x, y: at.y - 60 });
			for (let step = 1; step <= 12; step++) await touch.move({ x: at.x, y: at.y - 60 + step * 20 });
			await touch.up();
			await page.settled();
			expect([await layer(page), await listed(page)]).toEqual(['true', true]);
		}, true);
	});
});
