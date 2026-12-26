import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

/** Scrolls the page to its end and lets it settle. */
const toEnd = async (page: Awaited<ReturnType<typeof openFixture>>) => {
	await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
	await page.raw.waitForTimeout(100);
};

for (const theme of behaviorThemes) {
	describe(`the frame of a tab screen (${theme})`, () => {
		it('puts the content in a column up to 480, centered, with the tab header on top and the tab bar fixed 24 from the bottom and 16 from the sides', async () => {
			for (const width of [390, 1024]) {
				const page = await openFixture('TabScreenFixture', { ...phone, width, theme, props: { lines: '30' } });
				try {
					const screen = await page.rect('.t-screen');
					const head = await page.rect('.t-pagehead');
					const bar = await page.rect('.t-tabbar-wrap');
					expect(Math.round(screen.width)).toBe(Math.min(width, 480));
					expect(Math.round(screen.left)).toBe(Math.round((width - screen.width) / 2));
					expect(Math.round(head.top)).toBe(24);
					expect(Math.round(head.left - screen.left)).toBe(16);
					expect(Math.round(bar.left - screen.left)).toBe(16);
					expect(Math.round(screen.right - bar.right)).toBe(16);
					expect(Math.round(844 - bar.bottom)).toBe(24);
					await toEnd(page);
					expect(Math.round(844 - (await page.rect('.t-tabbar-wrap')).bottom)).toBe(24);
				} finally {
					await page.close();
				}
			}
		});

		it('stops the last element of a long list 24 above the tab bar, the same air as between the filters and the list', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { lines: '30' } });
			try {
				await toEnd(page);
				const last = await page.rect('#list > :last-child');
				const bar = await page.rect('.t-tabbar-wrap');
				const filters = await page.rect('#filters');
				const list = await page.rect('#list');
				expect(Math.round(list.top - filters.bottom)).toBe(24);
				expect(Math.round(bar.top - last.bottom)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it('stops the last element 24 above a summary bar over the tabs, which sits 16 above them', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { lines: '30', summary: 'yes' } });
			try {
				await toEnd(page);
				const last = await page.rect('#list > :last-child');
				const summary = await page.rect('.t-sumbar-wrap');
				const bar = await page.rect('.t-tabbar-wrap');
				expect(Math.round(bar.top - summary.bottom)).toBe(16);
				expect(Math.round(summary.top - last.bottom)).toBe(24);
				expect(Math.round(summary.left)).toBe(Math.round(bar.left));
				expect(Math.round(summary.width)).toBe(Math.round(bar.width));
			} finally {
				await page.close();
			}
		});

		it('keeps the summary bar of a screen with no tabs on the line of the tab bar, the last element of a long list 24 above it', async () => {
			for (const width of [390, 1024]) {
				const page = await openFixture('TabScreenFixture', { ...phone, width, theme, props: { lines: '30', summary: 'yes', bare: 'yes' } });
				try {
					await toEnd(page);
					const screen = await page.rect('.t-screen');
					const last = await page.rect('#list > :last-child');
					const summary = await page.rect('.t-sumbar-wrap');
					expect(Math.round(844 - summary.bottom)).toBe(24);
					expect(Math.round(summary.top - last.bottom)).toBe(24);
					expect(Math.round(summary.left - screen.left)).toBe(16);
					expect(Math.round(screen.right - summary.right)).toBe(16);
				} finally {
					await page.close();
				}
			}
		});

		it('brings what takes the focus at the foot above the summary bar of a screen with no tabs, with its error line in view', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { lines: '30', field: 'yes', summary: 'yes', bare: 'yes' } });
			try {
				await page.evaluate(() => window.scrollTo(0, 0));
				await page.evaluate(() => document.querySelector<HTMLElement>('#list > :last-child')!.focus({ preventScroll: true }));
				await page.raw.keyboard.press('Tab');
				await page.raw.waitForFunction(() => document.activeElement?.id === 'foot');
				await page.raw.waitForFunction(() => new Promise((done) => { const at = scrollY; requestAnimationFrame(() => requestAnimationFrame(() => done(scrollY === at))); }));
				await page.raw.waitForTimeout(200);
				const error = await page.rect('#foot-error');
				const summary = await page.rect('.t-sumbar-wrap');
				expect(Math.round(error.bottom)).toBeLessThanOrEqual(Math.round(summary.top));
			} finally {
				await page.close();
			}
		});

		for (const [name, bare] of [['over the tabs', ''], ['of a screen with no tabs', 'yes']] as const) {
			it(`stops the last element 24 above the tracker that the summary bar ${name} carries, whole and within reach of the finger`, async () => {
				for (const width of [390, 1024]) {
					const page = await openFixture('TabScreenFixture', { ...phone, width, theme, props: { lines: '30', summary: 'yes', over: 'yes', bare } });
					try {
						await toEnd(page);
						const last = await page.rect('#list > :last-child');
						const tracker = await page.rect('.t-tracker');
						const bar = await page.rect('.t-sumbar');
						expect(Math.round(tracker.top - last.bottom)).toBe(24);
						expect(Math.round(bar.top - tracker.bottom)).toBe(8);
						expect(Math.round(844 - bar.bottom)).toBe(bare ? 24 : 104);
						expect(
							await page.evaluate(() => {
								const row = document.querySelector('#list > :last-child')!;
								const { left, top, width, height } = row.getBoundingClientRect();
								return row.contains(document.elementFromPoint(left + width / 2, top + height / 2));
							})
						).toBe(true);
					} finally {
						await page.close();
					}
				}
			});
		}

		it('keeps the room of the summary bar alone when what goes before it is hidden, for the content and for the focus', async () => {
			for (const bare of ['', 'yes']) {
				const read = async (over: string) => {
					const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { lines: '30', summary: 'yes', over, bare } });
					try {
						await toEnd(page);
						const last = await page.rect('#list > :last-child');
						const bar = await page.rect('.t-sumbar');
						return { clear: Math.round(bar.top - last.bottom), focus: (await page.style('html', ['scrollPaddingBottom'])).scrollPaddingBottom };
					} finally {
						await page.close();
					}
				};
				const hidden = await read('hidden');
				expect(hidden).toEqual(await read(''));
				expect(hidden.clear).toBe(24);
			}
		});

		it('does not draw a tracker that is hidden, and the last element stops 24 above the bar as with the bar alone', async () => {
			for (const bare of ['', 'yes']) {
				const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { lines: '30', summary: 'yes', over: 'hidden-tracker', bare } });
				try {
					await toEnd(page);
					const tracker = await page.rect('.t-tracker');
					const last = await page.rect('#list > :last-child');
					const bar = await page.rect('.t-sumbar');
					expect([tracker.width, tracker.height]).toEqual([0, 0]);
					expect(Math.round(bar.top - last.bottom)).toBe(24);
				} finally {
					await page.close();
				}
			}
		});

		it('covers nothing and adds no scroll when a single thing does not fill the height', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { short: 'yes' } });
			try {
				expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(844);
				const only = await page.rect('#only');
				const bar = await page.rect('.t-tabbar-wrap');
				expect(only.bottom).toBeLessThan(bar.top);
			} finally {
				await page.close();
			}
		});

		it('centers an empty list with its action in the space between the filters and the tab bar, its button the only primary', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { empty: 'yes' } });
			try {
				const filters = await page.rect('#filters');
				const empty = await page.rect('#empty');
				const bar = await page.rect('.t-tabbar-wrap');
				expect(Math.abs(empty.top - filters.bottom - (bar.top - empty.bottom))).toBeLessThanOrEqual(1);
				expect(await page.evaluate(() => [...document.querySelectorAll('.t-btn--primary')].map((one) => one.closest('#empty') !== null))).toEqual([true]);
			} finally {
				await page.close();
			}
		});

		it('compacts an empty list without its icon and with less air on a phone too short for it, its message and button in view with no scroll', async () => {
			const page = await openFixture('TabScreenFixture', { width: 375, height: 548, touch: true, theme, props: { empty: 'yes' } });
			try {
				expect((await page.style('#empty > .t-ico', ['display'])).display).toBe('none');
				expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(548);
				const filters = await page.rect('#filters');
				const empty = await page.rect('#empty');
				const button = await page.rect('#empty .t-btn');
				const bar = await page.rect('.t-tabbar-wrap');
				expect(bar.top - button.bottom).toBeGreaterThanOrEqual(24);
				expect(Math.abs(empty.top - filters.bottom - (bar.top - empty.bottom))).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
			const tall = await openFixture('TabScreenFixture', { ...phone, theme, props: { empty: 'yes' } });
			try {
				expect((await tall.style('#empty > .t-ico', ['display'])).display).not.toBe('none');
			} finally {
				await tall.close();
			}
		});
	});
}
