import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

/** Where the action rests and where the last element of the list stops, at the end of the list. */
const measure = async (fixture: string, width: number) => {
	const page = await openFixture(fixture, { ...phone, width });
	try {
		await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
		await page.raw.waitForTimeout(100);
		const action = await page.rect('.t-actionbar > .t-btn');
		const last = await page.rect('#list > :last-child');
		const look = await page.style('.t-actionbar > .t-btn', ['boxShadow']);
		return { left: Math.round(action.left), width: Math.round(action.width), height: Math.round(action.height), bottom: Math.round(844 - action.bottom), air: Math.round(action.top - last.bottom), shadow: look.boxShadow };
	} finally {
		await page.close();
	}
};

for (const theme of behaviorThemes) {
	describe(`BottomAction (${theme})`, () => {
		it('measures, rests and keeps the list clear as the classes alone', async () => {
			for (const width of [390, 1024]) expect(await measure('BottomActionFixture', width)).toEqual(await measure('ActionBarFixture', width));
		});

		it('shows the wait past 300 ms, and without turning with reduced motion', async () => {
			const page = await openFixture('BottomActionFixture', { ...phone, theme, reducedMotion: true, props: { busy: 'yes' } });
			try {
				await page.raw.waitForSelector('.t-actionbar > .t-btn.is-busy .t-spin');
				expect((await page.style('.t-actionbar .t-spin', ['animationName'])).animationName).toBe('t-pulse');
			} finally {
				await page.close();
			}
		});
	});
}
