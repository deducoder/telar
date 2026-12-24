import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/browser/harness';

afterAll(closeHarness);

/** A computed color as the browser draws it, from a custom property. */
const paintOf = (value: string) => `(() => { const p = document.createElement('i'); p.style.color = '${value}'; p.style.backgroundColor = '${value}'; document.querySelector('.telar').append(p); const c = getComputedStyle(p).color; p.remove(); return c; })()`;
const colorOf = (variable: string) => paintOf(`var(${variable})`);
/** The track of a meter: a veil of the text, the same over any background. */
const TRACK = 'color-mix(in srgb, var(--text) 15%, transparent)';

describe('usage meters in a group', () => {
	for (const theme of behaviorThemes) {
		it(`draws the track of 6 as a veil of the text at 15%, the name in 15, the number muted with tabular figures and 16 between meters (${theme})`, async () => {
			const page = await openFixture('MetersFixture', { theme });
			try {
				const veil = await page.evaluate<string>(paintOf(TRACK));
				const muted = await page.evaluate<string>(colorOf('--text-muted'));
				const track = await page.style('#a .track', ['height', 'backgroundColor']);
				expect(track.height).toBe('6px');
				expect(track.backgroundColor).toBe(veil);
				expect((await page.style('#a', ['fontSize'])).fontSize).toBe('15px');
				const number = await page.style('#a > span:first-child > span:last-child', ['color', 'fontVariantNumeric']);
				expect(number.color).toBe(muted);
				expect(number.fontVariantNumeric).toContain('tabular-nums');
				const a = await page.rect('#a');
				const full = await page.rect('#full');
				const b = await page.rect('#b');
				expect(Math.round(full.top - a.bottom)).toBe(16);
				expect(Math.round(b.top - full.bottom)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it(`keeps the bar of a full meter in the accent and says its number in the text color with weight 500 (${theme})`, async () => {
			const page = await openFixture('MetersFixture', { theme });
			try {
				const text = await page.evaluate<string>(colorOf('--text'));
				const accent = await page.evaluate<string>(colorOf('--accent'));
				const number = await page.style('#full > span:first-child > span:last-child', ['color', 'fontWeight']);
				expect(number.color).toBe(text);
				expect(number.fontWeight).toBe('500');
				expect((await page.style('#full .track > i', ['backgroundColor'])).backgroundColor).toBe(accent);
				expect(await page.raw.locator('#full svg, #full .t-ico').count()).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`draws the track of grouped meters outside a group as the same veil and keeps 16 between them outside a group (${theme})`, async () => {
			const page = await openFixture('MetersFixture', { theme });
			try {
				const line = await page.evaluate<string>(paintOf(TRACK));
				const track = await page.style('#l1 .track', ['height', 'backgroundColor']);
				expect(track.height).toBe('6px');
				expect(track.backgroundColor).toBe(line);
				const a = await page.rect('#l1');
				const b = await page.rect('#l2');
				expect(Math.round(b.top - a.bottom)).toBe(16);
			} finally {
				await page.close();
			}
		});

		it(`keeps a single meter outside a group as it was, its track the same veil (${theme})`, async () => {
			const page = await openFixture('MetersFixture', { theme });
			try {
				const line = await page.evaluate<string>(paintOf(TRACK));
				const track = await page.style('#alone .track', ['height', 'backgroundColor']);
				expect(track.height).toBe('8px');
				expect(track.backgroundColor).toBe(line);
				expect((await page.style('#alone', ['fontSize'])).fontSize).toBe('14px');
			} finally {
				await page.close();
			}
		});
	}
});

describe('a meter written by hand with t-meter', () => {
	it('fills its track with a rounded bar of the accent as wide as it says, 8 under a line with its name and its number', async () => {
		const page = await openFixture('MetersFixture', { theme: behaviorThemes[0] });
		try {
			const text = await page.evaluate<string>(colorOf('--text'));
			const accent = await page.evaluate<string>(colorOf('--accent'));
			for (const [id, share, height] of [['alone', 0.3, 8], ['l1', 0.32, 6]] as const) {
				const [track, bar, line] = [await page.rect(`#${id} .track`), await page.rect(`#${id} .track > i`), await page.rect(`#${id} > span:first-child`)];
				expect(bar.width, id).toBeCloseTo(track.width * share, 0);
				expect([bar.left - track.left, bar.height, track.top - line.bottom], id).toEqual([0, height, 8]);
				expect(await page.style(`#${id} .track > i`, ['backgroundColor', 'borderTopRightRadius', 'transitionDuration', 'animationName']), id).toEqual({ backgroundColor: accent, borderTopRightRadius: '999px', transitionDuration: '0s', animationName: 'none' });
				expect((await page.style(`#${id} > span:first-child > span`, ['color'])).color, id).toBe(text);
				expect((await page.rect(`#${id} > span:first-child > span:last-child`)).right, id).toBeCloseTo(line.right, 1);
			}
		} finally {
			await page.close();
		}
	});
});
