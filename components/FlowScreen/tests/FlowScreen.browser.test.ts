import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;

for (const theme of behaviorThemes) {
	describe(`FlowScreen (${theme})`, () => {
		it('has the three fixed zones: back and help on top 8 from the edge, content, and the actions below', async () => {
			const page = await openFixture('FlowFixture', { theme, ...phone });
			try {
				const back = await page.rect('#back');
				const help = await page.rect('#help');
				expect(Math.round(back.left)).toBe(8);
				expect(Math.round(360 - help.right)).toBe(8);
				const top = await page.rect('.t-flow-top');
				expect(Math.round(top.height)).toBe(48);
				const content = await page.rect('.t-flow-content');
				expect(Math.round(content.left)).toBe(16);
				const primary = await page.rect('#primary');
				expect(Math.round(primary.left)).toBe(16);
				expect(Math.round(primary.width)).toBe(328);
				const foot = await page.rect('#foot-link');
				expect(foot.height).toBeGreaterThanOrEqual(24);
				const pad = await page.evaluate<number[]>(`(() => { const s = getComputedStyle(document.querySelector('#foot-link'), '::before'); return [parseFloat(s.top), parseFloat(s.bottom)]; })()`);
				expect(pad).toEqual([-10, -10]);
			} finally {
				await page.close();
			}
		});

		it('keeps the link under the last field to its text, 8 below the field, with the fields loose or in a form', async () => {
			const place = async (props: Record<string, string>) => {
				const page = await openFixture('FlowFixture', { theme, props, ...phone });
				try {
					const [title, field, link, content] = await Promise.all(['#title', '#field', '#forgot', '.t-flow-content'].map((one) => page.rect(one)));
					return { title: Math.round(title.top), field: Math.round(field.top), gap: Math.round(link.top - field.bottom), left: Math.round(link.left - content.left), narrow: link.width < content.width - 40 };
				} finally {
					await page.close();
				}
			};
			const loose = await place({ link: 'yes' });
			const inForm = await place({ form: 'yes' });
			expect(loose.gap).toBe(8);
			expect(loose.narrow).toBe(true);
			expect(inForm).toEqual(loose);
		});

		for (const [line, at] of [['high', 112], ['mid', 176], ['short', 240]] as const) {
			it(`starts the title on line ${at} in every variant of a ${line} screen`, async () => {
				const tops: number[] = [];
				for (const variant of ['plain', 'notice']) {
					const page = await openFixture('FlowFixture', { theme, props: { line, variant }, ...phone });
					try {
						tops.push(Math.round((await page.rect('#title')).top));
						expect(Math.round((await page.rect('.t-flow-content')).top)).toBe(at);
					} finally {
						await page.close();
					}
				}
				expect(tops).toEqual([at, at]);
			});
		}

		it('keeps the main action in the same place with or without a text action, and reserves 56 for it', async () => {
			const tops: number[] = [];
			for (const secondary of ['', 'yes']) {
				const page = await openFixture('FlowFixture', { theme, props: { secondary }, ...phone });
				try {
					tops.push(Math.round((await page.rect('#primary')).top));
					const slot = await page.evaluate<number>(`document.querySelector('.t-flow-bottom > .slot, .t-flow-bottom > #text').getBoundingClientRect().height`);
					expect(Math.round(slot)).toBe(56);
				} finally {
					await page.close();
				}
			}
			expect(tops[0]).toBe(tops[1]);
		});

		it('puts a paragraph written by hand 8 under the title, in the place of the subtitle', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { variant: 'notice' }, ...phone });
			try {
				const title = await page.rect('#title');
				const notice = await page.rect('#notice');
				expect(Math.round(notice.top - title.bottom)).toBe(8);
			} finally {
				await page.close();
			}
		});

		it('carries two answers in the zone below as the decision pair, at its top with no extra air and of the same size', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { pair: 'yes' }, ...phone });
			try {
				const zone = await page.rect('.t-flow-bottom');
				const pair = await page.rect('#pair');
				const other = await page.rect('#other');
				const primary = await page.rect('#primary');
				expect(Math.round(pair.top)).toBe(Math.round(zone.top));
				expect(Math.round(primary.top)).toBe(Math.round(zone.top));
				expect(Math.round(other.top)).toBe(Math.round(primary.top));
				expect(Math.round(other.left)).toBe(16);
				expect(Math.round(360 - primary.right)).toBe(16);
				expect(Math.round(other.width)).toBe(Math.round(primary.width));
				expect(Math.round(other.height)).toBe(56);
				expect(Math.round(primary.height)).toBe(56);
			} finally {
				await page.close();
			}
		});

		it('keeps the main action at the foot of a screen its content fits, 28 over its bottom edge', async () => {
			const page = await openFixture('FlowFixture', { theme, ...phone });
			try {
				expect(Math.round(760 - (await page.rect('#foot')).bottom)).toBe(28);
				expect(await page.evaluate(() => document.scrollingElement!.scrollHeight)).toBe(760);
			} finally {
				await page.close();
			}
		});

		it('puts the main action under a content that does not fit, without covering it, and reaches it by scrolling', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { tall: 'yes' }, ...phone });
			try {
				const content = await page.rect('.t-flow-content');
				const zone = await page.rect('.t-flow-bottom');
				expect(Math.round(zone.top - content.bottom)).toBeGreaterThanOrEqual(20);
				await page.scrollTo(await page.evaluate(() => document.scrollingElement!.scrollHeight - innerHeight));
				expect(Math.round(760 - (await page.rect('#foot')).bottom)).toBe(28);
			} finally {
				await page.close();
			}
		});

		it('lifts the content to line 112 and keeps the main action, the foot and the reserved space in place with the keyboard open', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { line: 'short', secondary: '' }, ...phone });
			try {
				expect(Math.round((await page.rect('.t-flow-content')).top)).toBe(240);
				const before = Math.round((await page.rect('#primary')).bottom);
				await page.evaluate(`document.querySelector('.t-flowscreen').classList.add('is-keyboard')`);
				expect(Math.round((await page.rect('.t-flow-content')).top)).toBe(112);
				expect(Math.round((await page.rect('#primary')).bottom)).toBe(before);
				expect((await page.style('#foot', ['display'])).display).not.toBe('none');
				expect((await page.style('.t-flow-bottom > .slot', ['display'])).display).not.toBe('none');
			} finally {
				await page.close();
			}
		});
		it('keeps the main action where it was under a content that does not fit when the keyboard lifts the content', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { line: 'short', tall: 'yes' }, ...phone });
			try {
				const before = Math.round((await page.rect('#primary')).bottom);
				await page.evaluate(() => document.querySelector('.t-flowscreen')!.classList.add('is-keyboard'));
				expect(Math.round((await page.rect('.t-flow-content')).top)).toBe(112);
				expect(Math.round((await page.rect('#primary')).bottom)).toBe(before);
			} finally {
				await page.close();
			}
		});

		it('does not take over the --line color of the theme with the title line', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { line: 'mid' }, ...phone });
			try {
				const inside = await page.evaluate<string>(`getComputedStyle(document.querySelector('.t-flowscreen')).getPropertyValue('--line').trim()`);
				const outside = await page.evaluate<string>(`getComputedStyle(document.querySelector('.telar')).getPropertyValue('--line').trim()`);
				expect(inside).toBe(outside);
			} finally {
				await page.close();
			}
		});
		it('drops a state head to the low line, its icon 64 above the title and clear of the back button', async () => {
			for (const line of ['high', 'mid', 'short']) {
				const page = await openFixture('FlowFixture', { theme, props: { line, variant: 'state' }, ...phone });
				try {
					expect(Math.round((await page.rect('#title')).top)).toBe(240);
					expect(Math.round((await page.rect('.t-statehead .ico')).top)).toBe(176);
					expect(Math.round((await page.rect('.t-statehead .ico')).bottom)).toBe(224);
				} finally {
					await page.close();
				}
			}
		});
		it('lets the high line win for a state head with the keyboard open', async () => {
			const page = await openFixture('FlowFixture', { theme, props: { line: 'short', variant: 'state' }, ...phone });
			try {
				await page.evaluate(`document.querySelector('.t-flowscreen').classList.add('is-keyboard')`);
				expect(Math.round((await page.rect('#title')).top)).toBe(112);
				expect(Math.round((await page.rect('.t-statehead .ico')).top)).toBe(48);
			} finally {
				await page.close();
			}
		});

		it('starts the title of the product on the line of the screen, in the letter of titles', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, ...phone });
			try {
				const title = await page.rect('.t-flow-head h1');
				expect(Math.round(title.top)).toBe(112);
				const [family, titles] = await page.evaluate<string[]>(`[getComputedStyle(document.querySelector('.t-flow-head h1')).fontFamily, getComputedStyle(document.querySelector('.telar')).getPropertyValue('--font-title')].map((one) => one.replace(/["'\\s]/g, ''))`);
				expect(family).toBe(titles);
			} finally {
				await page.close();
			}
		});

		it('puts the subtitle 8 under the title, in gray, and the fields 20 under it', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, ...phone });
			try {
				const title = await page.rect('.t-flow-head h1');
				const subtitle = await page.rect('.t-flow-head p');
				expect(Math.round(subtitle.top - title.bottom)).toBe(8);
				expect((await page.style('.t-flow-head p', ['color'])).color).toBe((await page.style('#muted', ['color'])).color);
				expect(Math.round((await page.rect('#field')).top - (await page.rect('.t-flow-head')).bottom)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('puts the fields 20 under the title when there is no subtitle, with no gap', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, props: { subtitle: '' }, ...phone });
			try {
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-flow-head p').length`)).toBe(0);
				const title = await page.rect('.t-flow-head h1');
				expect(Math.round((await page.rect('.t-flow-head')).bottom)).toBe(Math.round(title.bottom));
				expect(Math.round((await page.rect('#field')).top - title.bottom)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('puts the notice of the product 8 under the title and the fields 20 under the notice', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, props: { subtitle: '', notice: 'yes' }, ...phone });
			try {
				const title = await page.rect('.t-flow-head h1');
				const notice = await page.rect('#notice');
				expect(Math.round(notice.top - title.bottom)).toBe(8);
				expect(Math.round((await page.rect('.t-flow-head')).bottom)).toBe(Math.round(notice.bottom));
				expect(Math.round((await page.rect('#field')).top - notice.bottom)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('puts the subtitle 8 under the title, the notice 8 under the subtitle and the fields 20 under the notice', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, props: { notice: 'yes' }, ...phone });
			try {
				const title = await page.rect('.t-flow-head h1');
				const subtitle = await page.rect('.t-flow-head > p');
				const notice = await page.rect('#notice');
				expect(Math.round(subtitle.top - title.bottom)).toBe(8);
				expect(Math.round(notice.top - subtitle.bottom)).toBe(8);
				expect(Math.round((await page.rect('#field')).top - notice.bottom)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('leaves the notice in its own letter, not in the letter of the subtitle', async () => {
			const page = await openFixture('FlowHeadFixture', { theme, props: { notice: 'yes' }, ...phone });
			try {
				const text = await page.style('#notice-text', ['fontFamily', 'fontSize', 'lineHeight', 'color']);
				const own = await page.style('#notice', ['fontFamily', 'fontSize', 'lineHeight', 'color']);
				expect(text).toEqual(own);
				expect(text.color).not.toBe((await page.style('#muted', ['color'])).color);
				expect(Math.round((await page.rect('#notice-text')).top)).toBe(Math.round((await page.rect('#notice b')).bottom));
			} finally {
				await page.close();
			}
		});

		it('gives a head written with its public class the same look as the head of the component', async () => {
			const measure = async (props: Record<string, string>) => {
				const page = await openFixture('FlowHeadFixture', { theme, props, ...phone });
				try {
					const look = ['top', 'bottom', 'left', 'right'] as const;
					const box = async (selector: string) => {
						const rect = await page.rect(selector);
						return look.map((side) => Math.round(rect[side]));
					};
					return {
						title: await box('.t-flow-head h1'),
						subtitle: props.subtitle === '' ? null : await box('.t-flow-head > p'),
						notice: props.notice ? await box('#notice') : null,
						field: await box('#field'),
						font: await page.style('.t-flow-head h1', ['fontFamily', 'fontSize', 'lineHeight', 'fontWeight', 'color']),
						lede: props.subtitle === '' ? null : await page.style('.t-flow-head > p', ['fontFamily', 'fontSize', 'lineHeight', 'color'])
					};
				} finally {
					await page.close();
				}
			};
			for (const subtitle of ['yes', '']) {
				for (const notice of ['', 'yes']) {
					const name = `${subtitle ? 'subtitle' : 'no subtitle'}${notice ? ' and notice' : ''}`;
					expect(await measure({ head: 'classes', subtitle, notice }), name).toEqual(await measure({ head: 'props', subtitle, notice }));
				}
			}
		});
	});
}
