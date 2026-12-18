import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** Whether the text of each element can be selected, by the label it carries. */
const selectable = (page: Page, selector: string) =>
	page.raw.locator(selector).evaluateAll((all) =>
		all.map((one) => {
			const style = getComputedStyle(one);
			return { text: one.textContent!.trim() || (one as HTMLInputElement).value, select: style.userSelect || style.getPropertyValue('-webkit-user-select') };
		})
	);

describe.each(behaviorThemes)('holding a control in %s', (theme) => {
	// A control does not need its text selected: what has to be copied is offered with a button
	it('selects no text of a button, a row, a tab, a disclosure, an option or the label of a choice', async () => {
		const page = await openFixture('ControlHoldFixture', { theme });
		try {
			const controls = await selectable(page, '[data-control]');
			expect(controls.length).toBeGreaterThan(15);
			expect(controls.filter((one) => one.select !== 'none')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('selects no text of a link that is a control, even one that keeps its menu', async () => {
		const page = await openFixture('HoldLinksFixture', { theme });
		try {
			// A link made of words, or one inside a card, is held without its menu too, but its text is selected as it was
			const links = await selectable(page, '[data-control]:not([data-words]) a, a[data-hold="menu"]');
			expect(links.length).toBeGreaterThan(15);
			expect(links.filter((one) => one.select !== 'none')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('selects as always the text that is read: a title, a paragraph and its link, a value, code and a text link', async () => {
		const page = await openFixture('ControlHoldFixture', { theme });
		try {
			const content = await selectable(page, '[data-content]');
			expect(content).toHaveLength(6);
			expect(content.filter((one) => one.select === 'none')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('selects and edits as always what is typed in a field, also inside the label of a choice or a control', async () => {
		const page = await openFixture('ControlHoldFixture', { theme });
		try {
			const fields = await selectable(page, '[data-field]');
			expect(fields).toHaveLength(4);
			expect(fields.filter((one) => one.select === 'none')).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
