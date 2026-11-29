import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

for (const theme of behaviorThemes) {
	describe(`Tracker (${theme})`, () => {
		it('is a 64 pill on the raised surface with a line, the status 15/20 at 500 and the code in mono 15 muted', async () => {
			const page = await openFixture('TrackerFixture', { theme, ...phone });
			try {
				const pill = await page.rect('.t-tracker');
				expect(Math.round(pill.height)).toBe(64);
				const s = await page.style('.t-tracker', ['backgroundColor', 'borderTopWidth', 'borderTopLeftRadius']);
				expect(s.backgroundColor).toBe(await page.evaluate<string>(probe('--surface-raised', 'backgroundColor')));
				expect(s.borderTopWidth).toBe('1px');
				const b = await page.style('.t-tracker-r b', ['fontSize', 'lineHeight', 'fontWeight']);
				expect([b.fontSize, b.lineHeight, b.fontWeight]).toEqual(['15px', '20px', '500']);
				const code = await page.style('.t-tracker .code', ['fontSize', 'fontFamily', 'color']);
				expect(code.fontSize).toBe('15px');
				expect(code.fontFamily.toLowerCase()).toContain('mono');
				expect(code.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
				const row = await page.rect('.t-tracker-r');
				expect(Math.round(row.height)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('stacks 8 above the summary bar in one zone', async () => {
			const page = await openFixture('TrackerFixture', { theme, props: { mode: 'both' }, ...phone });
			try {
				const tracker = await page.rect('.t-tracker');
				const bar = await page.rect('.t-sumbar');
				expect(Math.round(bar.top - tracker.bottom)).toBe(8);
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-sumbar-wrap').length`)).toBe(1);
			} finally {
				await page.close();
			}
		});

		it('says how many are in progress in one line with the count below', async () => {
			const page = await openFixture('TrackerFixture', { theme, props: { mode: 'many' }, ...phone });
			try {
				const title = await page.rect('.t-tracker-r');
				const small = await page.rect('.t-tracker small');
				expect(small.top).toBeGreaterThanOrEqual(title.bottom - 0.5);
				expect(Math.round((await page.rect('.t-tracker')).height)).toBe(64);
			} finally {
				await page.close();
			}
		});

		it('stays under an open sheet', async () => {
			const page = await openFixture('TrackerFixture', { theme, props: { mode: 'sheet' }, ...phone });
			try {
				const pill = await page.rect('.t-tracker');
				const onTop = await page.evaluate<boolean>(`(() => { const el = document.elementFromPoint(${pill.left + pill.width / 2}, ${pill.top + pill.height / 2}); return !!el && !el.closest('.t-tracker'); })()`);
				expect(onTop).toBe(true);
			} finally {
				await page.close();
			}
		});
	});
}
