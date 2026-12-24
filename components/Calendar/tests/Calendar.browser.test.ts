import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('the days of a Calendar', () => {
	it('are 44 high in a calendar of 340, and the ones of the months next to it are gray', async () => {
		const page = await openFixture('CalendarFixture', { width: 768, height: 1024 });
		try {
			const calendar = await page.rect('.t-cal');
			expect([calendar.width, calendar.height]).toEqual([340, 378]);
			const day = await page.rect('[data-day="2026-12-09"]');
			expect([day.width, day.height]).toEqual([46, 44]);
			const muted = await page.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--text-muted)';
				return getComputedStyle(probe).color;
			});
			const color = async (one: string) => (await page.style(`[data-day="${one}"]`, ['color'])).color;
			expect([await color('2026-11-30'), await color('2027-01-01')]).toEqual([muted, muted]);
			expect(await color('2026-12-09')).not.toBe(muted);
		} finally {
			await page.close();
		}
	});
});
