import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the text that explains an example', () => {
	it('sits 12 over its example and 24 under the one before', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		try {
			const gaps = await page.raw.evaluate(() => {
				const near: number[] = [];
				const far: number[] = [];
				for (const demo of document.querySelectorAll('[data-section] > [data-demo]')) {
					const [before, after, own] = [demo.previousElementSibling!, demo.nextElementSibling, demo.getBoundingClientRect()];
					if (before.matches('p.text')) near.push(Math.round(own.top - before.getBoundingClientRect().bottom));
					if (after?.matches('p.text')) far.push(Math.round(after.getBoundingClientRect().top - own.bottom));
				}
				return { near, far };
			});
			expect(gaps.near.length).toBeGreaterThan(5);
			expect(gaps.far.length).toBeGreaterThan(2);
			expect(new Set(gaps.near)).toEqual(new Set([12]));
			expect(new Set(gaps.far)).toEqual(new Set([24]));
		} finally {
			await page.close();
		}
	}, 90000);
});

describe('the rules after an example', () => {
	// Rules after an example, after one with several states and after a table of states
	it.each([
		['components/buttons', 1440],
		['components/buttons', 390],
		['components/app-bar', 1440],
		['components/lists', 1440],
		['components/lists', 390]
	])('sit 24 under it in %s at %i wide', async (path, width) => {
		const page = await openManual(path, { width, height: 900 });
		try {
			const gaps = await page.raw.locator('[data-section] > :is([data-demo], [data-state-table]) + [data-rules]').evaluateAll((all) =>
				all.map((rules) => Math.round(rules.getBoundingClientRect().top - rules.previousElementSibling!.getBoundingClientRect().bottom))
			);
			expect(gaps.length).toBeGreaterThan(0);
			expect(new Set(gaps)).toEqual(new Set([24]));
		} finally {
			await page.close();
		}
	}, 90000);
});
