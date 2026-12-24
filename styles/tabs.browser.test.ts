import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

/** What the browser computes for a style written with the tokens. */
const computed = (page: Page, css: string, properties: string[]) =>
	page.raw.evaluate(
		([css, properties]) => {
			const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
			probe.style.cssText = css as string;
			const style = getComputedStyle(probe);
			const values = (properties as string[]).map((name) => style.getPropertyValue(name));
			probe.remove();
			return values;
		},
		[css, properties]
	);
const styleOf = (page: Page, selector: string, properties: string[]) =>
	page.raw.locator(selector).evaluate((one, properties) => properties.map((name) => getComputedStyle(one).getPropertyValue(name)), properties);

for (const theme of behaviorThemes) {
	describe(`the tabs of a segmented control (${theme})`, () => {
		it('draw the chosen one as the chosen option of any segmented control', async () => {
			const page = await openFixture('SegPressedFixture', { theme });
			try {
				const chosen = ['color', 'font-weight', 'background-color'];
				expect(await styleOf(page, '#tabs-on', chosen)).toEqual(await styleOf(page, '#buttons [aria-pressed="true"]', chosen));
				expect(await styleOf(page, '#tabs-off', chosen)).toEqual(await styleOf(page, '#buttons-off', chosen));
			} finally {
				await page.close();
			}
		});

		it('put their content 20 under the control and 4 in from its sides', async () => {
			const page = await openFixture('SegPressedFixture', { theme });
			try {
				const [control, panel] = [await page.rect('#tabs'), await page.rect('#panel')];
				expect(panel.top - control.bottom).toBe(20);
				expect(panel.left).toBe(control.left);
				expect(await styleOf(page, '#panel', ['padding-left', 'padding-right'])).toEqual(['4px', '4px']);
			} finally {
				await page.close();
			}
		});

		it('show on the tab and on its content the focus ring of the options of a form', async () => {
			const page = await openFixture('SegPressedFixture', { theme });
			try {
				const ring = ['outline-style', 'outline-width', 'outline-offset', 'outline-color'];
				const expected = await computed(page, 'outline:1.5px solid var(--accent);outline-offset:2px', ring);
				// A key pressed first, so the focus a script gives is the one of a keyboard
				await page.raw.keyboard.press('Shift');
				for (const id of ['#tabs-on', '#panel']) {
					await page.raw.locator(id).focus();
					expect(await styleOf(page, id, ring), id).toEqual(expected);
				}
			} finally {
				await page.close();
			}
		});
	});
}
