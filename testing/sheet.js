import { still, TIMEOUT } from './still.js';

/**
 * A `Sheet`, found by its title; without it, the only one in the page.
 * @param {import('playwright-core').Page} page
 * @param {string} [title]
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').SheetHelper}
 */
export function sheet(page, title, { timeout = TIMEOUT } = {}) {
	const all = page.locator('.t-sheet[role="dialog"]');
	const root = title === undefined ? all : all.and(page.getByRole('dialog', { name: title, exact: true }));
	// With a section open, the head of the sheet under it stays in the page, hidden
	const head = root.locator('.t-sheet-head:visible');
	return {
		root,
		async opened() {
			await root.waitFor({ state: 'visible', timeout });
			await still(root, { timeout, what: 'the sheet' });
		},
		close: () => head.locator('> button:first-child').click({ timeout }),
		done: () => head.locator('.t-iconbtn--primary').click({ timeout }),
		closed: () => root.waitFor({ state: 'detached', timeout })
	};
}
