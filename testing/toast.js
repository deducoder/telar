import { still, TIMEOUT } from './still.js';

/** A toast lives 4 s (07c Toast, `Toast.svelte`): `gone()` waits that, and its exit within the time of the helper. */
const LIFE = 4000;

/**
 * The `Toast` of the page: when one replaces another, the new one.
 * @param {import('playwright-core').Page} page
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').ToastHelper}
 */
export function toast(page, { timeout = TIMEOUT } = {}) {
	const root = page.locator('.t-toast').last();
	return {
		root,
		async shown() {
			await root.waitFor({ state: 'visible', timeout });
			await still(root, { timeout, what: 'the toast' });
		},
		text: () => root.locator(':scope > span').innerText({ timeout }),
		async gone() {
			// The pointer on the toast stops its time: a mouse left there by the test would keep it for ever
			if (await page.locator('.t-toast:hover').count()) await page.mouse.move(0, 0);
			await root.waitFor({ state: 'detached', timeout: LIFE + timeout });
		}
	};
}
