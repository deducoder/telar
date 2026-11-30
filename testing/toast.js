import { still, TIMEOUT } from './still.js';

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
		action: () => root.getByRole('button').click({ timeout }),
		gone: () => root.waitFor({ state: 'detached', timeout })
	};
}
