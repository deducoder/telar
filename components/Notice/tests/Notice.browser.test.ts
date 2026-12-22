import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

// How the button looks next to the link is checked once, in styles/notice.browser.test.ts.
describe('Notice with an action that acts in the page', () => {
	for (const theme of behaviorThemes) {
		it(`is a button next to the link, does its action from the keyboard and, while it waits, keeps the focus and does nothing (${theme})`, async () => {
			const page = await openFixture('NoticeFixture', { theme });
			try {
				const done = () => page.raw.evaluate(() => (window as unknown as { __done: number }).__done);
				expect(await page.raw.evaluate(() => [document.querySelector('#link .t-notice')!.tagName, document.querySelector('#button .t-notice')!.tagName])).toEqual(['A', 'BUTTON']);
				await page.raw.focus('#button .t-notice');
				await page.raw.keyboard.press('Enter');
				expect(await done()).toBe(1);
				const now = await page.raw.evaluate(() => ({ busy: document.activeElement?.getAttribute('aria-busy'), disabled: document.activeElement?.getAttribute('aria-disabled'), inside: !!document.activeElement?.closest('#button') }));
				expect(now, 'the focus stays on the notice that waits').toEqual({ busy: 'true', disabled: 'true', inside: true });
				await page.raw.click('#button .t-notice', { force: true });
				await page.raw.keyboard.press('Enter');
				expect(await done()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}
});

describe('Notice whose link opens apart', () => {
	it('tells the product that it was used and goes to its page', async () => {
		const page = await openFixture('NoticeLinkFixture');
		try {
			await page.raw.click('#used .t-notice');
			expect(await page.raw.evaluate(() => [(window as unknown as { __used: number }).__used, location.hash])).toEqual([1, '#cambio']);
		} finally {
			await page.close();
		}
	});

	it('opens its page in another tab, which gets no hold of this one nor its address, and leaves this one as it was', async () => {
		const page = await openFixture('NoticeLinkFixture');
		try {
			const before = page.raw.url();
			const [other] = await Promise.all([page.raw.context().waitForEvent('page', { timeout: 3000 }), page.raw.click('#apart .t-notice')]);
			await other.waitForLoadState();
			expect(other.url()).toContain('apart');
			expect(await other.evaluate(() => ({ opener: window.opener, referrer: document.referrer }))).toEqual({ opener: null, referrer: '' });
			expect(page.raw.url()).toBe(before);
			await other.close();
		} finally {
			await page.close();
		}
	});
});
