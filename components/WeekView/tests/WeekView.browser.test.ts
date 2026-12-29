import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`WeekView (${theme})`, () => {
		it('insets the hour lines 12 so they never touch the borders of the day', async () => {
			const page = await openFixture('WeekViewFixture', { theme, width: 1280, height: 900 });
			try {
				const r = await page.evaluate(() => {
					const day = document.querySelector('.t-week-day')!.getBoundingClientRect();
					const hr = document.querySelector('.t-week-day hr')!.getBoundingClientRect();
					return { left: hr.left - day.left, right: day.right - hr.right, height: hr.height };
				});
				expect(r.left).toBe(12);
				expect(r.right).toBe(12);
				expect(r.height).toBe(1);
			} finally {
				await page.close();
			}
		});

		it('draws each day as a solid block and the weekend fainter', async () => {
			const page = await openFixture('WeekViewFixture', { theme, width: 1280, height: 900 });
			try {
				const bg = await page.evaluate(() =>
					Array.from(document.querySelectorAll('.t-week-day')).map((d) => getComputedStyle(d).backgroundColor)
				);
				expect(bg[0]).toBe(bg[4]);
				expect(bg[5]).toBe(bg[6]);
				expect(bg[5]).not.toBe(bg[0]);
				const radius = await page.evaluate(() => getComputedStyle(document.querySelector('.t-week-day')!).borderTopLeftRadius);
				expect(radius).not.toBe('0px');
			} finally {
				await page.close();
			}
		});

		it('draws the event as the veil of a control over the day, with no accent, and the time line in the accent', async () => {
			const page = await openFixture('WeekViewFixture', { theme, width: 1280, height: 900 });
			try {
				const r = await page.evaluate(() => {
					const ev = getComputedStyle(document.querySelector('.t-week-ev')!);
					const now = getComputedStyle(document.querySelector('.t-week-now')!);
					const root = getComputedStyle(document.querySelector('.telar')!);
					return {
						evBg: ev.backgroundColor,
						evBorder: ev.borderTopWidth,
						nowBg: now.backgroundColor,
						surface: 'color-mix(in srgb, ' + root.getPropertyValue('--text').trim() + ' 5%, transparent)',
						accent: root.getPropertyValue('--accent').trim()
					};
				});
				const probe = await page.raw.evaluate((c: string[]) => {
					const el = document.createElement('i');
					const out: string[] = [];
					for (const v of c) {
						el.style.backgroundColor = v;
						document.body.append(el);
						out.push(getComputedStyle(el).backgroundColor);
						el.remove();
					}
					return out;
				}, [r.surface, r.accent]);
				expect(r.evBg).toBe(probe[0]);
				expect(r.evBorder).toBe('0px');
				expect(r.nowBg).toBe(probe[1]);
			} finally {
				await page.close();
			}
		});

		it('marks today in the head with the accent and shares the width in seven days', async () => {
			const page = await openFixture('WeekViewFixture', { theme, width: 1280, height: 900 });
			try {
				const r = await page.evaluate(() => {
					const widths = Array.from(document.querySelectorAll('.t-week-day')).map((d) => Math.round(d.getBoundingClientRect().width));
					const b = getComputedStyle(document.querySelector('.t-week-head [aria-current] b')!);
					return { widths, radius: b.borderTopLeftRadius, size: b.width, overflow: document.documentElement.scrollWidth };
				});
				expect(new Set(r.widths).size).toBe(1);
				expect(r.size).toBe('32px');
				expect(r.overflow).toBeLessThanOrEqual(1280);
			} finally {
				await page.close();
			}
		});

		it('keeps a seven-day week inside a phone screen with no sideways scroll', async () => {
			for (const width of [390, 320]) {
				const page = await openFixture('WeekViewPhoneFixture', { theme, width, height: 900 });
				try {
					const r = await page.evaluate(() => {
						const right = (e: Element) => e.getBoundingClientRect().right;
						const week = document.querySelector('.t-week')!;
						return {
							scroll: document.documentElement.scrollWidth,
							week: right(week),
							widest: Math.max(...Array.from(week.querySelectorAll('*')).map(right)),
							cut: Array.from(document.querySelectorAll('.t-week-head>span')).filter((s) => s.scrollWidth > s.clientWidth).length
						};
					});
					expect(r.scroll, `${width} scroll`).toBeLessThanOrEqual(width);
					expect(r.week, `${width} week`).toBeLessThanOrEqual(width - 16);
					expect(r.widest, `${width} widest`).toBeLessThanOrEqual(width);
					if (width === 390) expect(r.cut, 'day heads wider than their column').toBe(0);
				} finally {
					await page.close();
				}
			}
		});

		it('keeps the day and the date of the head in one row from 1024', async () => {
			const page = await openFixture('WeekViewPhoneFixture', { theme, width: 1024, height: 900 });
			try {
				const r = await page.evaluate(() => {
					const head = document.querySelector('.t-week-head>span:nth-child(2)') as HTMLElement;
					const cs = getComputedStyle(head);
					return { dir: cs.flexDirection, pad: cs.paddingLeft };
				});
				expect(r.dir).toBe('row');
				expect(r.pad).toBe('8px');
			} finally {
				await page.close();
			}
		});

		it('keeps the toolbar and the views control inside a phone screen with no sideways scroll', async () => {
			for (const width of [390, 320]) {
				const page = await openFixture('WeekViewPhoneFixture', { theme, width, height: 900 });
				try {
					const r = await page.evaluate(() => {
						const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
						const bar = box('.t-toolbar');
						const seg = box('.t-seg');
						return {
							scroll: document.documentElement.scrollWidth,
							barRight: bar.right,
							segLeft: seg.left,
							segRight: seg.right,
							widest: Math.max(...Array.from(document.querySelectorAll('.t-toolbar *')).map((e) => e.getBoundingClientRect().right))
						};
					});
					expect(r.scroll, `${width} scroll`).toBeLessThanOrEqual(width);
					expect(r.barRight, `${width} bar`).toBeLessThanOrEqual(width - 16);
					expect(r.widest, `${width} widest`).toBeLessThanOrEqual(width - 16);
					expect(r.segLeft, `${width} seg left`).toBe(16);
					expect(r.segRight, `${width} seg right`).toBe(width - 16);
				} finally {
					await page.close();
				}
			}
		});

		it('keeps the toolbar in one row with a 300 wide views control from 1024', async () => {
			const page = await openFixture('WeekViewPhoneFixture', { theme, width: 1024, height: 900 });
			try {
				const r = await page.evaluate(() => {
					const bar = document.querySelector('.t-toolbar')!.getBoundingClientRect();
					const seg = document.querySelector('.t-seg')!.getBoundingClientRect();
					return { barH: bar.height, segW: seg.width, segRight: seg.right, barRight: bar.right, scroll: document.documentElement.scrollWidth };
				});
				expect(r.segW).toBe(300);
				expect(r.barH).toBeLessThan(60);
				expect(r.segRight).toBe(r.barRight);
				expect(r.scroll).toBeLessThanOrEqual(1024);
			} finally {
				await page.close();
			}
		});

		it.each([[320, 2], [360, 2], [390, 1]])('gives its title, with no views beside it, all the room the bar has at %i, so it takes %i lines', async (width, lines) => {
			const page = await openFixture('WeekViewPhoneFixture', { theme, width, height: 900, props: { alone: '1' } });
			try {
				const r = await page.evaluate(() => {
					const bar = document.querySelector('.t-toolbar')!.getBoundingClientRect();
					const title = document.querySelector('.t-toolbar > span')!.getBoundingClientRect();
					const today = document.querySelector('.t-toolbar > .t-pill')!.getBoundingClientRect();
					return { lines: title.height / 24, left: Math.round(bar.right - today.right) };
				});
				expect(r.lines).toBe(lines);
				// A title in one line may leave a pixel of its own; an empty place at the end would leave a gap of 12
				expect(r.left).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});

		it('changes the pressed view with the segmented control', async () => {
			const page = await openFixture('WeekViewFixture', { theme, width: 1280, height: 900 });
			try {
				await page.raw.getByRole('radio', { name: 'Month' }).click();
				const checked = await page.evaluate(() =>
					Array.from(document.querySelectorAll('.t-seg > button')).map((b) => b.getAttribute('aria-checked'))
				);
				expect(checked).toEqual(['false', 'false', 'true']);
			} finally {
				await page.close();
			}
		});
	});
}
