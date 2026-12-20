import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };

describe('the sheet of «How many» in Buttons of the manual', () => {
	it('shows its two decisions of the same width and its two tertiaries of the same width', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			const demo = page.raw.locator('[data-demo="how-many"] [data-stage]');
			await demo.scrollIntoViewIfNeeded();
			const widths = (selector: string) => demo.locator(selector).evaluateAll((all) => all.map((button) => button.getBoundingClientRect().width));
			const decisions = await widths('.t-btn--primary, .t-btn--secondary');
			const tertiaries = await widths('.t-btn--text.t-btn--small');
			expect(decisions).toHaveLength(2);
			expect(tertiaries).toHaveLength(2);
			expect(Math.abs(decisions[0] - decisions[1])).toBeLessThanOrEqual(0.5);
			expect(Math.abs(tertiaries[0] - tertiaries[1])).toBeLessThanOrEqual(0.5);
			expect(decisions[0]).toBeGreaterThan(0);
			expect(tertiaries[0]).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('the bottom action in Buttons of the manual', () => {
	it('rests at the foot of each of its four screens, 24 from the bottom, and only the waiting one turns into its wait', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			for (const id of ['bottom-action', 'bottom-action-quiet', 'bottom-action-busy', 'bottom-action-disabled']) {
				const stage = page.raw.locator(`[data-demo="${id}"] [data-stage]`);
				await stage.scrollIntoViewIfNeeded();
				const [box, action] = await Promise.all([stage.boundingBox(), stage.locator('.t-actionbar > .t-btn').boundingBox()]);
				expect(Math.round(box!.y + box!.height - (action!.y + action!.height)), id).toBe(24);
			}
			await page.raw.waitForSelector('[data-demo="bottom-action-busy"] .t-actionbar > .t-btn.is-busy .t-spin');
			expect(await page.raw.locator('[data-demo="bottom-action-quiet"] .t-actionbar > a.is-quiet[href]').count()).toBe(1);
			expect(await page.raw.locator('[data-demo="bottom-action-disabled"] .t-actionbar > button:disabled').count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);
});
