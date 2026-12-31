import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';
import { menu } from './index.js';

afterAll(closeHarness);

describe('the menu helper of @deducoder/telar/testing', () => {
	it('opens it from its trigger, and comes back with the menu where it stays', async () => {
		const page = await openFixture('MenuFixture');
		const more = menu(page.raw, 'More');
		await more.open();
		const at = await page.rect('.t-menu');
		await page.raw.waitForTimeout(700);
		expect(await page.rect('.t-menu')).toEqual(at);
		expect(await more.item('Share').isVisible()).toBe(true);
		// Opening an open one leaves it open
		await more.open();
		expect(await more.item('Share').isVisible()).toBe(true);
		await page.close();
	});

	it('chooses an option by its text and waits until the menu is closed', async () => {
		const page = await openFixture('MenuFixture');
		const more = menu(page.raw, 'More');
		await more.choose('Rename');
		await more.closed();
		expect(await page.attribute('[aria-haspopup="menu"]', 'aria-expanded')).toBe('false');
		await page.close();
	});

	it('chooses an option of a menu that marks the one it has', async () => {
		const page = await openFixture('TableFixture', { width: 390, height: 800 });
		const sort = menu(page.raw, 'Ordenar', { timeout: 1500 });
		await sort.choose('Precio');
		await sort.closed();
		expect(await page.attribute('.telar', 'data-sort')).toBe('price');
		await page.close();
	});

	it('finds an unavailable option by its text, with the reason it shows', async () => {
		const page = await openFixture('MenuFixture', { props: { off: '1' } });
		const more = menu(page.raw, 'More', { timeout: 1500 });
		await more.open();
		expect(await more.item('Delete').getAttribute('aria-disabled', { timeout: 1500 })).toBe('true');
		expect(await more.item('Del').count()).toBe(0);
		// With the quotes a text of a product can have
		await page.raw.evaluate(() => (document.querySelector('.t-menu-two')!.firstChild!.textContent = `Delete "Ana's" list`));
		expect(await more.item(`Delete "Ana's" list`).count()).toBe(1);
		await page.close();
	});

	it('counts as closed when the option chosen takes the trigger away', async () => {
		const page = await openFixture('MenuFixture');
		const more = menu(page.raw, 'More', { timeout: 1500 });
		await more.choose('Rename');
		await page.raw.evaluate(() => document.querySelector('[aria-haspopup="menu"]')!.parentElement!.remove());
		await more.closed();
		await page.close();
	});
});
