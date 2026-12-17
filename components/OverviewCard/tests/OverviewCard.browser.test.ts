import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

describe('OverviewCard', () => {
	it('takes a long name to two lines that end before its settings, which keep their place in every state', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1200, theme: behaviorThemes[0] });
		try {
			const title = await page.rect('#long h4');
			const button = await page.rect('#long .t-card-head > .t-iconbtn');
			expect(Math.round(title.height)).toBe(44);
			expect(title.right).toBeLessThanOrEqual(button.left);
			const places = [];
			for (const id of ['active', 'paused', 'scheduled', 'finished', 'long']) {
				const card = await page.rect(`#${id}`);
				const own = await page.rect(`#${id} .t-card-head > .t-iconbtn`);
				places.push([Math.round(own.top - card.top), Math.round(card.right - own.right)]);
			}
			expect(new Set(places.map(String)).size).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('keeps its settings button, the whole area it paints when pressed, inside the card, at the top and the right of its content', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1200, theme: behaviorThemes[0] });
		try {
			for (const id of ['active', 'long']) {
				const one = await page.raw.evaluate((id) => {
					const card = document.getElementById(id)!.querySelector('.t-card')!;
					const style = getComputedStyle(card);
					const box = card.getBoundingClientRect();
					const button = card.querySelector('.t-card-head > .t-iconbtn')!.getBoundingClientRect();
					return { top: button.top - (box.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop)), right: box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight) - button.right };
				}, id);
				expect(Math.abs(one.top), id).toBeLessThanOrEqual(0.5);
				expect(Math.abs(one.right), id).toBeLessThanOrEqual(0.5);
			}
		} finally {
			await page.close();
		}
	});

	it('keeps its three values on one line when a label takes two lines, each label starting on the same line', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1400 });
		try {
			const figures = (card: string) =>
				page.raw.evaluate((card) => {
					const box = (el: Element) => el.getBoundingClientRect();
					return [...document.querySelectorAll(`#${card} .t-figs > div`)].map((one) => {
						const [label, value] = [box(one.querySelector('dt')!), box(one.querySelector('dd')!)];
						return { labelTop: label.top, labelHeight: label.height, valueTop: value.top, gap: value.top - label.bottom };
					});
				}, card);
			const wrapped = await figures('wrap');
			expect(wrapped).toHaveLength(3);
			// The third label does not fit in one line of 18
			expect(wrapped[2].labelHeight).toBe(36);
			expect(wrapped[0].labelHeight).toBe(18);
			for (const one of wrapped) {
				expect(one.valueTop).toBe(wrapped[0].valueTop);
				expect(one.labelTop).toBe(wrapped[0].labelTop);
			}
			// With labels of one line each, the value stays at 4 from its label
			for (const one of await figures('active')) expect(one.gap).toBe(4);
			expect(wrapped[2].gap).toBe(4);
		} finally {
			await page.close();
		}
	});

	it('keeps the separator of a long rule on the line of the status, and the rule whole in the lines it needs', async () => {
		const page = await openFixture('OverviewFixture', { width: 390, height: 1600 });
		try {
			const detail = (card: string) =>
				page.raw.evaluate((card) => {
					const line = document.querySelector(`#${card} .t-card-head > div > span`)!;
					const rule = line.querySelector(':scope > span:not(.t-badge)')!;
					const range = document.createRange();
					range.selectNodeContents(rule);
					// The first character of each line of the rule
					const starts: string[] = [];
					let top = -1;
					for (const text of [...rule.childNodes].filter((one): one is Text => one.nodeType === 3)) {
						for (let i = 0; i < text.length; i++) {
							range.setStart(text, i);
							range.setEnd(text, i + 1);
							const box = range.getBoundingClientRect();
							if (box.width && Math.abs(box.top - top) > 4) {
								starts.push(text.data[i]);
								top = box.top;
							}
						}
					}
					const [badge, box, head] = [line.querySelector('.t-badge')!, rule, line.parentElement!].map((one) => one.getBoundingClientRect());
					return { starts, sameLine: Math.abs(badge.top - box.top) < 4, afterBadge: box.left - badge.right, right: box.right, headRight: head.right, cut: rule.scrollWidth > rule.clientWidth + 1 };
				}, card);
			const long = await detail('rule');
			expect(long.sameLine).toBe(true);
			expect(long.starts.length).toBeGreaterThan(1);
			expect(long.starts[0]).toBe('·');
			expect(long.starts.slice(1)).not.toContain('·');
			expect(long.right).toBeLessThanOrEqual(long.headRight + 0.5);
			expect(long.cut).toBe(false);
			// A short rule stays on the line of the status, at 6 from it
			const short = await detail('active');
			expect(short.starts).toEqual(['·']);
			expect(short.sameLine).toBe(true);
			expect(short.afterBadge).toBeCloseTo(6, 0);
		} finally {
			await page.close();
		}
	});

	it('draws its settings as a link of the size and in the place of the button, which opens their page', async () => {
		const button = await openFixture('OverviewFixture', { width: 390, height: 1600 });
		const link = await openFixture('OverviewFixture', { width: 390, height: 1600, props: { href: '#ajustes' } });
		try {
			const round = ({ left, top, width, height }: { left: number; top: number; width: number; height: number }) => [left, top, width, height].map(Math.round);
			expect(await link.raw.locator('#active button').count()).toBe(0);
			expect(round(await link.rect('#active .t-card-head > a.t-iconbtn'))).toEqual(round(await button.rect('#active .t-card-head > button.t-iconbtn')));
			const look = ['color', 'backgroundColor', 'textDecorationLine', 'borderRadius'];
			expect(await link.style('#active .t-card-head > a.t-iconbtn', look)).toEqual(await button.style('#active .t-card-head > button.t-iconbtn', look));
			await link.raw.click('#active .t-card-head > a.t-iconbtn');
			await link.raw.waitForFunction(() => location.hash === '#ajustes');
		} finally {
			await button.close();
			await link.close();
		}
	});

	it('tells the product of the click on its settings link, which goes to its page unless the product cancels it', async () => {
		for (const cancel of ['', '1']) {
			const page = await openFixture('OverviewFixture', { width: 390, height: 1600, props: { href: '#ajustes', cancel } });
			try {
				await page.raw.click('#active .t-card-head > a.t-iconbtn');
				await page.raw.waitForFunction(() => document.querySelector('#heard')!.textContent === '1');
				if (cancel) expect(await page.raw.evaluate(() => location.hash)).toBe('');
				else await page.raw.waitForFunction(() => location.hash === '#ajustes');
			} finally {
				await page.close();
			}
		}
	});
});
