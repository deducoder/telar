import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

describe('the wide footer', () => {
	it('reads whole on a phone: no word broken, nothing cut and each social link with its 44 inside its column', async () => {
		const page = await openFixture('WideFooterFixture', { width: 390, height: 844 });
		try {
			const found = await page.raw.evaluate(() => {
				const foot = document.querySelector('.t-foot')!;
				const style = getComputedStyle(foot);
				const box = foot.getBoundingClientRect();
				const left = box.left + parseFloat(style.paddingLeft);
				const right = box.right - parseFloat(style.paddingRight);
				const broken: string[] = [];
				const walker = document.createTreeWalker(foot, NodeFilter.SHOW_TEXT);
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					const text = node.textContent ?? '';
					for (const match of text.matchAll(/\S+/g)) {
						const range = document.createRange();
						range.setStart(node, match.index!);
						range.setEnd(node, match.index! + match[0].length);
						const lines = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
						if (lines.size > 1) broken.push(match[0]);
					}
				}
				const cut = [...foot.querySelectorAll('.cols span, .cols a, .brand, .about, .strip a, .strip span')]
					.filter((el) => el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().right > right + 0.5)
					.map((el) => el.textContent?.trim());
				const social = [...foot.querySelectorAll('.social a')].map((a) => {
					const r = a.getBoundingClientRect();
					return { width: r.width, height: r.height, inside: r.left >= left - 0.5 && r.right <= right + 0.5 };
				});
				return { broken, cut, social };
			});
			expect(found.broken).toEqual([]);
			expect(found.cut).toEqual([]);
			expect(found.social).toEqual(Array(3).fill({ width: 44, height: 44, inside: true }));
		} finally {
			await page.close();
		}
	});

	it('keeps its columns on a desktop: the identity in 4 of 12 and the data to its right', async () => {
		const page = await openFixture('WideFooterFixture', { width: 1280, height: 900 });
		try {
			const top = await page.rect('.t-foot .top');
			const who = await page.rect('.t-foot .who');
			const cols = await page.rect('.t-foot .cols');
			expect(Math.abs(who.width - (top.width - 11 * 24) / 3 - 72)).toBeLessThanOrEqual(1);
			expect(cols.left).toBeGreaterThan(who.right);
			expect(Math.abs(cols.top - who.top)).toBeLessThanOrEqual(1);
		} finally {
			await page.close();
		}
	});
});
