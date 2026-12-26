import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = async (page: FixturePage) => {
	await page.raw.click('button[aria-haspopup="menu"]');
	await page.raw.waitForFunction(() => document.activeElement!.matches('[role="menuitem"]'));
};

describe('a press out of an open menu', () => {
	it('reaches what it presses, without moving the page, when its button is out of sight', async () => {
		const page = await openFixture('DateStateFixture', { width: 1280, height: 800 });
		try {
			await open(page);
			await page.raw.evaluate(() => window.scrollTo(0, 900));
			await page.raw.click('#far');
			expect(await page.raw.textContent('#touched')).toBe('1');
			expect(await page.raw.evaluate(() => window.scrollY)).toBe(900);
			expect(await page.attribute('button[aria-haspopup="menu"]', 'aria-expanded')).toBe('false');
		} finally {
			await page.close();
		}
	});
});
