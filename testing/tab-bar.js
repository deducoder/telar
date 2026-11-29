import { still, TIMEOUT } from './still.js';

/**
 * A `TabBar`, found by the name of its navigation.
 * @param {import('playwright-core').Page} page
 * @param {string} label
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').TabBarHelper}
 */
export function tabBar(page, label, { timeout = TIMEOUT } = {}) {
	const root = page.getByRole('navigation', { name: label, exact: true });
	const tab = (name) => root.getByRole('link').filter({ has: page.getByText(name, { exact: true }) });
	const chosen = page.locator('[aria-current="page"]');
	return {
		root,
		tab,
		async go(name) {
			await tab(name).click({ timeout });
			await tab(name).and(chosen).waitFor({ timeout });
			await still(root, { timeout, what: 'the tab bar' });
		},
		current: () => root.locator('a[aria-current="page"] > span').innerText({ timeout })
	};
}
