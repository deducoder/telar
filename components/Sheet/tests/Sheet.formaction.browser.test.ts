import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const settle = (page: Page) => page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((s) => s.getAnimations().length === 0));

describe('a button of a section of a sheet with its own formaction', () => {
	for (const under of ['', 'yes']) {
		it(`sends the fields of the section there and never saves, and the button of its head goes back without sending (${under ? 'over a sheet' : 'opened from the page'})`, async () => {
			const page = await openFixture('SheetSectionFormactionFixture', { width: 390, height: 844, theme: behaviorThemes[0], props: { under } });
			try {
				const posts: string[] = [];
				await page.raw.route('**/sections/1/delete', (route) => {
					posts.push(route.request().postData() ?? '');
					return route.fulfill({ status: 204 });
				});
				const enter = async () => {
					await page.raw.click(under ? '#inside' : '#open');
					await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Editar sección');
					await settle(page);
				};
				await enter();
				const sent = page.raw.waitForRequest('**/sections/1/delete', { timeout: 5000 });
				await page.raw.click('#delete');
				expect((await sent).method()).toBe('POST');
				// The browser says it sends it before the one that answers has it
				await expect.poll(() => posts.length).toBe(1);
				expect(posts[0]).toContain('name');
				expect(await page.raw.textContent('#saved')).toBe('0');
				await page.raw.fill('input[name="name"]', 'Uno');
				await page.raw.click('.t-sheet-head button[type="submit"]');
				await page.raw.waitForFunction(() => document.querySelector('#saved')?.textContent === '1');
				expect(posts).toHaveLength(1);
			} finally {
				await page.close();
			}
		});
	}
});
