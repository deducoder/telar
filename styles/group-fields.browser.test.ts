import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// A field inside a group is deprecated: it goes loose or in a card. Until v0.11.0, which removes this test with the rules
// `.t-group>.t-field` and `.t-group>.t-field+.t-field` of styles/telar.css, it looks as it did
describe('fields inside a group, deprecated', () => {
	it('keep their padding, and a line between one and the next', async () => {
		const page = await openFixture('GroupFieldsFixture');
		try {
			const drawn = await page.raw.evaluate(() => {
				const style = (id: string) => getComputedStyle(document.getElementById(id)!);
				const edge = (id: string) => ({ padding: `${style(id).paddingTop} ${style(id).paddingRight} ${style(id).paddingBottom} ${style(id).paddingLeft}`, border: `${style(id).borderTopWidth} ${style(id).borderTopStyle}`, color: style(id).borderTopColor });
				return { first: edge('first'), second: edge('second'), loose: edge('loose'), line: style('line').color };
			});
			expect(drawn.first).toEqual({ padding: '16px 0px 16px 0px', border: '0px none', color: expect.any(String) });
			expect(drawn.second).toEqual({ padding: '16px 0px 16px 0px', border: '1px solid', color: drawn.line });
			expect(drawn.loose.padding).toBe('0px 0px 0px 0px');
		} finally {
			await page.close();
		}
	});
});
