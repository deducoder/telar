import { still, TIMEOUT } from './still.js';

/**
 * A `Fab`, found by its label (the one of the page without it).
 * @param {import('playwright-core').Page} page
 * @param {string} [label]
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').FabHelper}
 */
export function fab(page, label, { timeout = TIMEOUT } = {}) {
	const all = page.locator('.t-fab');
	const root = label === undefined ? all : all.and(page.getByLabel(label, { exact: true }));
	const folded = page.locator('.is-collapsed');
	const settle = async (one) => {
		await one.waitFor({ timeout });
		await still(root, { timeout, what: 'the floating button' });
	};
	return {
		root,
		async isFolded() {
			await root.waitFor({ timeout });
			return (await root.and(folded).count()) > 0;
		},
		folded: () => settle(root.and(folded)),
		unfolded: () => settle(root.and(page.locator(':not(.is-collapsed)'))),
		tap: () => root.click({ timeout })
	};
}
