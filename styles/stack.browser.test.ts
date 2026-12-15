import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// The stack (`t-stack`): rows and cards that follow one another, 8 apart
const phone = { width: 390, height: 844, touch: true } as const;
const boxes = (selector: string) => (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.raw.evaluate((s) => [...document.querySelectorAll(s)].map((node) => node.getBoundingClientRect().toJSON() as DOMRect), selector);

describe('a stack of rows and cards', () => {
	it('puts them one under another 8 apart, each as wide as the column, in light and dark', async () => {
		for (const theme of behaviorThemes) {
			const page = await openFixture('StackFixture', { ...phone, theme });
			try {
				const stack = await page.rect('#stack');
				const items = await boxes('#stack > *')(page);
				expect(items.length, theme).toBe(4);
				expect(Math.round(stack.width), theme).toBe(390 - 32);
				for (const [i, item] of items.entries()) {
					expect(Math.round(item.width), theme).toBe(Math.round(stack.width));
					expect(Math.round(item.left), theme).toBe(Math.round(stack.left));
					if (i) expect(item.top - items[i - 1].bottom, theme).toBeCloseTo(8, 1);
				}
				expect(items[0].top, theme).toBeCloseTo(stack.top, 1);
				expect(items[3].bottom, theme).toBeCloseTo(stack.bottom, 1);
			} finally {
				await page.close();
			}
		}
	});

	it('keeps with the blocks of the body of a screen the distance they keep with one another', async () => {
		const page = await openFixture('StackFixture', phone);
		try {
			const [first, second, stack, last] = await Promise.all(['#first', '#second', '#stack', '#last'].map((s) => page.rect(s)));
			const between = second.top - first.bottom;
			expect(between).toBeCloseTo(24, 1);
			expect(stack.top - second.bottom).toBeCloseTo(between, 1);
			expect(last.top - stack.bottom).toBeCloseTo(between, 1);
		} finally {
			await page.close();
		}
	});
});
