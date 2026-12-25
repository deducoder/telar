import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

async function opened(fixture: string, props: Record<string, string>): Promise<Page> {
	const page = await openFixture(fixture, { width: 1280, height: 600, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.focus('#open');
	await page.raw.keyboard.press('Enter');
	await still(page, 1);
	return page;
}
/** Waits until there are that many dialogs and none moves. */
const still = (page: Page, count: number) =>
	page.raw.waitForFunction((many) => {
		const all = [...document.querySelectorAll('.t-dialog')];
		return all.length === many && all.every((one) => one.getAnimations().length === 0);
	}, count);
const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.className || document.activeElement!.tagName);

describe('the focus of a Dialog with something a person cannot reach', () => {
	for (const kind of ['hidden', 'none', 'invisible', 'inert', 'fieldset', 'closed']) {
		it(`starts on its first field and goes round with Tab: ${kind} first`, async () => {
			const page = await opened('DialogReachFixture', { first: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Shift+Tab');
				expect(await focused(page)).toBe('g');
			} finally {
				await page.close();
			}
		});

		it(`goes round with Tab: ${kind} last`, async () => {
			const page = await opened('DialogReachFixture', { last: kind });
			try {
				await expect.poll(() => focused(page)).toBe('f');
				await page.raw.keyboard.press('Tab');
				await page.raw.keyboard.press('Tab');
				expect(await focused(page)).toBe('f');
			} finally {
				await page.close();
			}
		});
	}
});
