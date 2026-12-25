import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';
import { actionSheet, menu } from './index.js';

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

describe('the action sheet helper of @deducoder/telar/testing', () => {
	it('opens it again right after a choice, while the one before is still leaving', async () => {
		const page = await openFixture('ActionSheetFixture', { props: { closed: '1' } });
		const actions = actionSheet(page.raw, 'Actions', { timeout: 1500 });
		await actions.choose('Second');
		await actions.choose('First');
		await actions.closed();
		expect(await page.raw.locator('#chosen').innerText()).toBe('a');
		await page.close();
	});

	for (const [width, as] of [
		[360, 'a sheet'],
		[1280, 'a menu']
	] as const) {
		it(`finds an unavailable option with its reason, and counts as closed without its trigger, as ${as}`, async () => {
			const page = await openFixture('ActionSheetFixture', { width, props: { closed: '1', states: '1', reason: 'It has 4 items.' } });
			const actions = actionSheet(page.raw, 'Actions', { timeout: 1500 });
			await actions.open();
			expect(await actions.item('Third').getAttribute('aria-disabled', { timeout: 1500 })).toBe('true');
			await actions.choose('Second');
			await page.raw.evaluate(() => document.querySelectorAll('[aria-haspopup]').forEach((el) => el.remove()));
			await actions.closed();
			await page.close();
		});
	}

	for (const [width, as] of [
		[360, 'a sheet'],
		[1280, 'a menu']
	] as const) {
		it(`chooses an option by its text where it is ${as}, ${width} px wide`, async () => {
			const page = await openFixture('ActionSheetFixture', { width, props: { closed: '1' } });
			const actions = actionSheet(page.raw, 'Actions');
			await actions.open();
			expect(await actions.item('Second').isVisible()).toBe(true);
			expect(await actions.root.count()).toBe(1);
			await actions.choose('Second');
			await actions.closed();
			expect(await page.raw.locator('#chosen').innerText()).toBe('b');
			await page.close();
		});
	}

	it('comes back from open() with the sheet where it stays', async () => {
		const page = await openFixture('ActionSheetFixture', { props: { closed: '1' } });
		await actionSheet(page.raw, 'Actions').open();
		const at = await page.rect('.t-actsheet');
		await page.raw.waitForTimeout(700);
		expect(await page.rect('.t-actsheet')).toEqual(at);
		await page.close();
	});
});
