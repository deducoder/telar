import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 700 } as const;

for (const theme of behaviorThemes) {
	describe(`the row of pills that follows the content (${theme})`, () => {
		it('stays at the top while the page goes down, with the surface of the page behind it and nothing seen under it', async () => {
			const page = await openFixture('FollowPillsFixture', { ...phone, theme });
			try {
				await page.scrollTo(1200);
				await page.fontsDrawn();
				const row = await page.raw.locator('.t-pills--follow').evaluate((nav: HTMLElement) => {
					const box = nav.getBoundingClientRect();
					const style = getComputedStyle(nav);
					const surface = getComputedStyle(nav.closest('.telar')!).backgroundColor;
					// Between the pills and at the edges of the row, what is on screen is the row, not the page under it
					const points = [
						[2, box.top + 2],
						[box.right - 2, box.top + 2],
						[box.left + box.width / 2, box.top + 1],
						[box.left + box.width / 2, box.bottom - 1]
					];
					return {
						top: Math.round(box.top),
						left: Math.round(box.left),
						right: Math.round(box.right),
						background: style.backgroundColor,
						surface,
						padding: [style.paddingTop, style.paddingBottom],
						hits: points.map(([x, y]) => nav.contains(document.elementFromPoint(x, y)))
					};
				});
				expect(row.top).toBe(0);
				expect([row.left, row.right]).toEqual([0, 390]);
				expect(row.background).toBe(row.surface);
				expect(row.padding).toEqual(['8px', '8px']);
				expect(row.hits).toEqual([true, true, true, true]);
			} finally {
				await page.close();
			}
		});

		it('draws a pill that is a link like a pill that is a button: no underline, and the marked one in the accent', async () => {
			const page = await openFixture('FollowPillsFixture', { ...phone, theme });
			try {
				const pills = await page.raw.locator('.t-pills--follow > a.t-pill').evaluateAll((all) =>
					all.slice(0, 2).map((pill) => {
						const style = getComputedStyle(pill);
						return { line: style.textDecorationLine, color: style.color, height: Math.round(pill.getBoundingClientRect().height) };
					})
				);
				const accent = await page.raw.locator('.telar').evaluate((root) => {
					const probe = document.createElement('span');
					probe.style.color = 'var(--accent)';
					root.append(probe);
					const color = getComputedStyle(probe).color;
					probe.remove();
					return color;
				});
				expect(pills.map((one) => one.line)).toEqual(['none', 'none']);
				expect(pills.map((one) => one.height)).toEqual([44, 44]);
				expect(pills[0].color).toBe(accent);
				expect(pills[1].color).not.toBe(accent);
			} finally {
				await page.close();
			}
		});

		it('lands the section of a pill that is chosen just under the row, with nothing asked of the sections', async () => {
			const page = await openFixture('FollowPillsFixture', { ...phone, theme, reducedMotion: true });
			try {
				await page.raw.locator('.t-pills--follow > a.t-pill').nth(2).click();
				await page.raw.waitForFunction(() => window.scrollY > 0);
				const row = await page.rect('.t-pills--follow');
				const section = await page.rect('#s2');
				expect(Math.round(row.top)).toBe(0);
				expect(Math.abs(section.top - row.bottom)).toBeLessThanOrEqual(1);
			} finally {
				await page.close();
			}
		});

		it('does not move the page when a pill takes the focus', async () => {
			const page = await openFixture('FollowPillsFixture', { ...phone, theme, reducedMotion: true });
			try {
				await page.scrollTo(1500);
				await page.raw.locator('.t-pills--follow > a.t-pill').first().focus();
				expect(await page.evaluate(() => window.scrollY)).toBe(1500);
			} finally {
				await page.close();
			}
		});

		it('leaves the margin a product gives its sections, and gives none in a page with no pills that follow it', async () => {
			const page = await openFixture('FollowPillsFixture', { ...phone, theme });
			const plain = await openFixture('WrapFixture', { ...phone, theme });
			try {
				await page.raw.addStyleTag({ content: 'section{scroll-margin-top:80px}' });
				expect((await page.style('#s1', ['scrollMarginTop'])).scrollMarginTop).toBe('80px');
				expect((await plain.style('#foot', ['scrollMarginTop'])).scrollMarginTop).toBe('0px');
			} finally {
				await page.close();
				await plain.close();
			}
		});
	});
}
