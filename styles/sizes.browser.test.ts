import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// The measures of the pieces that are not buttons, next to the ones of the buttons (button-size.browser.test.ts)
const phone = { width: 390, height: 844, touch: true } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
const open = (part: string, options: Parameters<typeof openFixture>[1] = {}) => openFixture('SizesFixture', { ...phone, ...options, props: { part, ...options.props } });

describe('a loose stepper', () => {
	it('keeps its pill shape, as tall as its buttons', async () => {
		const page = await open('stepper');
		try {
			const pill = (await page.style('#loose', ['borderTopLeftRadius'])).borderTopLeftRadius;
			expect(parseFloat(pill)).toBeGreaterThanOrEqual(22);
			expect((await page.style('#small', ['borderTopLeftRadius'])).borderTopLeftRadius).toBe(pill);
			expect([(await page.rect('#loose')).height, (await page.rect('#small')).height]).toEqual([44, 32]);
		} finally {
			await page.close();
		}
	});
});
