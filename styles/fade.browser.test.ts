import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// The fade under the bars fixed at the bottom: what passes under the tab bar, the summary bar over the tabs or the bottom action blurs and
// fades to the background of the page before it reaches the bar
const phone = { width: 390, height: 844, touch: true } as const;

/**
 * The fade of the screen as the browser draws it, and the color of the page behind it, measured against the end of the page. It hangs from
 * the highest bar, as the sheet hangs its foot, because Safari of the iPhone draws under its toolbar what hangs from a fixed element and
 * never a pseudo-element fixed on its own. It is two layers: the color (`::after`), which goes on under the end of the page, and the blur
 * (`::before`), which stops at it, because Safari cuts a blur at the end of the page in a straight line.
 */
const fade = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.raw.evaluate(() => {
		const page = getComputedStyle(document.querySelector('.telar')!).backgroundColor;
		const bar = [...document.querySelectorAll('.t-screen > :is(.t-tabbar-wrap, .t-sumbar-wrap, .t-actionbar)')].find(
			(one) => getComputedStyle(one, '::after').content !== 'none'
		);
		if (!bar) return { drawn: false, opacity: 0, page };
		const foot = bar.getBoundingClientRect().bottom;
		// Where a layer starts and ends on the screen: `bottom` counts up from the foot of the bar it hangs from
		const span = (style: CSSStyleDeclaration) => {
			const end = foot - parseFloat(style.bottom);
			return { top: end - parseFloat(style.height), end };
		};
		const after = getComputedStyle(bar, '::after');
		const before = getComputedStyle(bar, '::before');
		const color = span(after);
		const blur = span(before);
		return {
			drawn: before.content !== 'none',
			position: after.position,
			// What shows above the end of the page, and how far it goes on under it
			height: Math.round(innerHeight - color.top),
			under: Math.round(color.end - innerHeight),
			width: Math.round(parseFloat(after.width)) === innerWidth,
			image: after.backgroundImage,
			blur: { filter: before.backdropFilter || before.getPropertyValue('-webkit-backdrop-filter'), position: before.position, height: Math.round(innerHeight - blur.top), end: Math.round(blur.end - innerHeight) },
			opacity: Math.max(Number(after.opacity), Number(before.opacity)),
			events: [after.pointerEvents, before.pointerEvents].join(),
			page
		};
	});

const screens = [
	{ name: 'the tab bar', fixture: 'TabScreenFixture', props: { lines: '30' }, height: 144, bar: '.t-tabbar-wrap' },
	{ name: 'the summary bar over the tabs', fixture: 'TabScreenFixture', props: { lines: '30', summary: 'yes' }, height: 224, bar: '.t-sumbar-wrap' },
	{ name: 'the summary bar with no tabs', fixture: 'TabScreenFixture', props: { lines: '30', summary: 'yes', bare: 'yes' }, height: 144, bar: '.t-sumbar-wrap' },
	{ name: 'the bottom action', fixture: 'ActionBarFixture', props: { lines: '30' }, height: 128, bar: '#action' }
];

for (const theme of ['light', 'dark'] as const) {
	describe(`the fade under a bar fixed at the bottom (${theme})`, () => {
		for (const screen of screens) {
			it(`blurs what passes under ${screen.name} and fades it to the page, 56 above the bar, down to the edge`, async () => {
				const page = await openFixture(screen.fixture, { ...phone, theme, props: screen.props });
				try {
					await page.scrollTo(200);
					const drawn = await fade(page);
					expect(drawn).toMatchObject({ drawn: true, position: 'absolute', height: screen.height, width: true, opacity: 1, events: 'none,none' });
					expect(drawn.blur).toEqual({ filter: 'blur(8px)', position: 'absolute', height: screen.height, end: 0 });
					// Safari of the iPhone draws the page on under its own toolbar, up to 160 below the end of the page: the fade goes on there,
					// so nothing shows sharp under it and no straight line cuts it
					expect(drawn.under).toBeGreaterThanOrEqual(160);
					// Solid in the color of the page from 70% of what shows down: the edge, and the bar of Safari that takes it, are the page
					const stop = new RegExp(`${drawn.page.replace(/[()]/g, '\\$&')} ([\\d.]+)px\\)$`).exec(drawn.image!);
					expect(stop, drawn.image).not.toBeNull();
					expect(Number(stop![1])).toBeCloseTo(screen.height * 0.7, 0);
				} finally {
					await page.close();
				}
			});
		}

		for (const screen of screens) {
			it(`turns the fade off at the end of the list under ${screen.name}, so the last element, 24 above the bar, shows whole and sharp`, async () => {
				const page = await openFixture(screen.fixture, { ...phone, theme, props: screen.props });
				try {
					await page.scrollTo(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight));
					// WebKit stops a few millionths short of 0 at the end of the range, which no screen draws
					expect((await fade(page)).opacity).toBeCloseTo(0, 3);
					const bar = await page.rect(screen.bar);
					const last = await page.rect('#list > :last-child');
					expect(Math.round(bar.top - last.bottom)).toBe(24);
				} finally {
					await page.close();
				}
			});
		}

		it('draws no fade where the content does not reach the bar', async () => {
			const page = await openFixture('TabScreenFixture', { ...phone, theme, props: { short: 'yes' } });
			try {
				expect((await fade(page)).opacity).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('draws no fade on a screen with no bar at the bottom', async () => {
			const page = await openFixture('ActionBarFixture', { ...phone, theme, props: { lines: '30' } });
			try {
				await page.raw.evaluate(() => document.querySelector('.t-actionbar')!.remove());
				await page.scrollTo(200);
				expect((await fade(page)).drawn).toBe(false);
			} finally {
				await page.close();
			}
		});
	});
}
