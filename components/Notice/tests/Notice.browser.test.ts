import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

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
