import { still, TIMEOUT } from './still.js';

/** The button, or the link, that opens something and has this name. */
const opener = (page, name) => page.getByRole('button', { name, exact: true }).or(page.getByRole('link', { name, exact: true })).and(page.locator('[aria-haspopup]'));

const expanded = (page) => page.locator('[aria-expanded="true"]');

/**
 * The option with this label: the one with that name, or the one that writes it over a reason, which its name also reads.
 * @param {import('playwright-core').Page} page
 * @param {import('playwright-core').Locator} options
 * @param {import('playwright-core').Locator} named
 * @param {string} label
 */
const option = (page, options, named, label) =>
	named.or(options.filter({ has: page.locator(`xpath=.//*[contains(@class,"t-menu-two")][normalize-space(text()[1])=${literal(label.replace(/\s+/g, ' ').trim())}]`) }));

/** A text as XPath writes it, with whatever quotes it has. */
const literal = (text) => (text.includes("'") ? `concat('${text.split("'").join(`', "'", '`)}')` : `'${text}'`);

/**
 * A `Menu`, found by the name of its trigger.
 * @param {import('playwright-core').Page} page
 * @param {string} name
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').MenuHelper}
 */
export function menu(page, name, { timeout = TIMEOUT } = {}) {
	const trigger = opener(page, name);
	// The menu takes the name of its trigger, and stays in the page, folded into it, while it is closed
	const root = page.getByRole('menu', { name, exact: true, includeHidden: true });
	const wrap = page.locator('.t-menu-wrap').filter({ has: root });
	const item = (label) => option(page, root.getByRole('menuitem'), root.getByRole('menuitem', { name: label, exact: true }), label);
	async function open() {
		if ((await trigger.getAttribute('aria-expanded', { timeout })) !== 'true') await trigger.click({ timeout });
		await trigger.and(expanded(page)).waitFor({ timeout });
		await still(wrap, { timeout, what: 'the menu' });
	}
	return {
		root,
		item,
		open,
		async choose(label) {
			await open();
			await item(label).click({ timeout });
		},
		async closed() {
			// No trigger that is open: it closed, or what was chosen took the trigger away
			await trigger.and(expanded(page)).waitFor({ state: 'detached', timeout });
			if (await wrap.count()) await still(wrap, { timeout, what: 'the menu' });
		}
	};
}

/**
 * An `ActionSheet`, found by the name of its trigger: a sheet on a phone and a menu from 1024 px.
 * @param {import('playwright-core').Page} page
 * @param {string} name
 * @param {import('./index.js').Options} [options]
 * @returns {import('./index.js').MenuHelper}
 */
export function actionSheet(page, name, { timeout = TIMEOUT } = {}) {
	const trigger = opener(page, name);
	const wide = menu(page, name, { timeout });
	const panel = page.locator('.t-actsheet[role="dialog"]').and(page.getByRole('dialog', { name, exact: true }));
	const asMenu = async () => (await trigger.getAttribute('aria-haspopup', { timeout })) === 'menu';
	const item = (label) => option(page, panel.getByRole('button'), panel.getByRole('button', { name: label, exact: true }), label).or(wide.item(label));
	async function open() {
		if (await asMenu()) return wide.open();
		if ((await trigger.getAttribute('aria-expanded', { timeout })) !== 'true') {
			// The one of the choice before may still be leaving
			await panel.waitFor({ state: 'detached', timeout });
			await trigger.click({ timeout });
		}
		await panel.waitFor({ state: 'visible', timeout });
		await still(panel, { timeout, what: 'the action sheet' });
	}
	return {
		root: panel.or(wide.root),
		item,
		open,
		async choose(label) {
			await open();
			await item(label).click({ timeout });
		},
		async closed() {
			await wide.closed();
			await panel.waitFor({ state: 'detached', timeout });
		}
	};
}
