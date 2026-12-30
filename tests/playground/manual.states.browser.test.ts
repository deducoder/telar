import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { stateNames, states } from './manual/states/states';

afterAll(closeHarness);

const desk = { width: 1280, height: 900 };

describe('the page of the states', () => {
	it('tells the ten states in order, each drawn, with what it means and what it changes', async () => {
		const page = await openManual('foundations/states', { ...desk, theme: 'light' });
		try {
			const rows = page.raw.locator('[data-section="list"] [data-state]');
			expect(await rows.evaluateAll((all) => all.map((one) => one.getAttribute('data-state')))).toEqual([...stateNames]);
			for (const [at, name] of stateNames.entries()) {
				expect(await rows.nth(at).locator('.said > *').allTextContents(), name).toEqual([name, states[name].means, states[name].changes]);
				expect((await rows.nth(at).locator('[data-held] :is(button, input)').first().boundingBox())!.width, name).toBeGreaterThan(20);
			}
		} finally {
			await page.close();
		}
	});
});
