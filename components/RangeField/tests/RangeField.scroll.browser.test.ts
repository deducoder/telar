import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { PANEL, isOpen, open, put, scrolled, sides, wheel } from '../../../tests/browser/scrolls';

afterAll(closeHarness);

const types = [
	{ type: 'date', start: '2026-12-01', end: '2026-12-31', box: 'button.t-input' },
	{ type: 'time', start: '09:00', end: '18:00', box: 'input[role="combobox"]' }
];

describe('the open panel of a box of RangeField when a person scrolls', () => {
	it.each(types.flatMap((one) => [0, 1].flatMap((at) => [null, '.telar'].map((holder) => ({ ...one, at, holder })))))('closes at its side, with the same period and the focus in its box: $type, box $at, in $holder', async ({ type, start, end, box, at, holder }) => {
		const page = await openFixture('RangeTypesFixture', { width: 768, height: 900, props: { type, start, end, top: '300' } });
		try {
			// Without a box, it is the page that scrolls
			await page.raw.addStyleTag({ content: `.telar>form{padding-bottom:1500px}${holder ? '.telar{height:700px;min-height:0!important;overflow:auto}' : ''}` });
			await page.raw.waitForSelector(box);
			await put(page, holder, 100);
			await page.raw.evaluate(([box, at]) => document.querySelectorAll(box)[at].setAttribute('data-box', ''), [box, at] as const);
			const one = { opener: '[data-box]', panel: PANEL, holder };
			await open(page, one);
			const seen = await sides(page, one);
			await wheel(page, 40, { x: 740, y: 640 });
			await expect.poll(() => isOpen(page)).toBe(false);
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.hasAttribute('data-box'))).toBe(true);
			await page.settled();
			expect([await scrolled(page, holder), await seen(), await page.raw.textContent('#value')]).toEqual([140, ['under'], `${start} ${end}`]);
		} finally {
			await page.close();
		}
	});
});
