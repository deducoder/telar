import { afterAll, describe, expect, it } from 'vitest';
import { chromium, webkit } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

const list = '.t-autocomplete-list';

describe('the list of a field', () => {
	it('is as wide as its field and shows five whole rows of 44, with the rest one scroll away', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const [field, menu, rows] = [await page.rect('#field .t-input'), await page.rect('#field .t-menu'), await page.rect(list)];
			expect([menu.left - field.left, menu.width - field.width, rows.height, menu.height]).toEqual([0, 0, 220, 238]);
			const tall = await page.raw.locator(`${list} > button`).evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height));
			expect(new Set(tall)).toEqual(new Set([44]));
		} finally {
			await page.close();
		}
	});

	it('stops in a whole row wherever its scroll is left', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const { left, top } = await page.rect(list);
			await page.raw.mouse.move(left + 40, top + 40);
			await page.raw.mouse.wheel(0, 57);
			await page.raw.waitForFunction((list) => document.querySelector(list)!.scrollTop > 0, list);
			await expect.poll(() => page.raw.locator(list).evaluate((one) => one.scrollTop % 44)).toBe(0);
			expect(await page.raw.locator(list).evaluate((one) => one.scrollTop)).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('ends a long name in «…», marks one row at a time and says in grey that there is none', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const long = page.raw.locator(`${list} > button:nth-child(5) > span`);
			expect(await long.evaluate((one) => [getComputedStyle(one).textOverflow, one.scrollWidth > one.clientWidth])).toEqual(['ellipsis', true]);
			const fill = (at: number) => page.raw.locator(`${list} > button:nth-child(${at})`).evaluate((one) => getComputedStyle(one).backgroundColor);
			await page.raw.hover(`${list} > button:nth-child(3)`);
			await page.settled();
			expect(await fill(1)).not.toBe('rgba(0, 0, 0, 0)');
			expect(await fill(3)).toBe('rgba(0, 0, 0, 0)');
			expect(await page.style(`${list} mark`, ['backgroundColor', 'fontWeight'])).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0)', fontWeight: '500' });
			expect((await page.style('.t-autocomplete-none', ['color'])).color).toBe(await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--text-muted)';
				return getComputedStyle(probe).color;
			}));
		} finally {
			await page.close();
		}
	});

	it('says that there is none in the letter and at the place of an option, and in as many lines as it needs', async () => {
		const page = await openFixture('AutocompleteStyleFixture', { width: 390, height: 844 });
		try {
			const letter = ['fontSize', 'lineHeight', 'fontWeight', 'fontFamily'];
			expect(await page.style('#none .t-autocomplete-none', letter)).toEqual(await page.style(`${list} > button:nth-child(2)`, letter));
			const said = await page.raw.evaluate(() =>
				['#none', '#none-long'].map((id) => {
					const menu = document.querySelector(id)!.getBoundingClientRect();
					const range = document.createRange();
					range.selectNodeContents(document.querySelector(`${id} p`)!);
					const lines = [...new Set([...range.getClientRects()].map((one) => Math.round(one.top)))].length;
					const { left, right } = range.getBoundingClientRect();
					return { height: menu.height, start: left - menu.left, inside: right <= menu.right - 20, lines };
				})
			);
			// 9 of the menu and 12 of its own around lines of 22
			for (const one of said) expect(one).toEqual({ height: 2 * 9 + 2 * 12 + 22 * one.lines, start: 21, inside: true, lines: one.lines });
			expect(said.map((one) => one.lines > 2)).toEqual([false, true]);
		} finally {
			await page.close();
		}
	});
});

describe('the list of the browser that stands for a field', () => {
	const engine = process.env.TELAR_ENGINE === 'webkit' ? webkit : chromium;
	const css = ['../dist/tokens.css', './telar.css'].map((path) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8')).join('');
	const body = `<div class="telar"><div class="t-autocomplete"><div class="t-affix t-affix--end"><select class="t-input t-autocomplete-native" aria-label="Ciudad"><option>Comitán</option></select><input class="t-input" aria-label="Ciudad"><button class="t-fieldbtn" aria-label="Quitar"></button></div></div></div>`;

	it.each([
		[false, ['SELECT']],
		[true, ['INPUT', 'BUTTON']]
	])('is the only one seen without a script, and never with one: %s', async (javaScriptEnabled, seen) => {
		const browser = await engine.launch();
		try {
			const page = await browser.newPage({ javaScriptEnabled });
			await page.setContent(`<style>${css}</style>${body}`);
			const shown: string[] = [];
			for (const one of await page.locator('.t-affix > *').all()) if (await one.isVisible()) shown.push(await one.evaluate((node) => node.tagName));
			expect(shown).toEqual(seen);
		} finally {
			await browser.close();
		}
	});

	it.each([
		['light', ''],
		['dark', ''],
		['light', 'disabled'],
		['dark', 'disabled'],
		['light', 'class="t-input t-autocomplete-native is-error"'],
		['dark', 'class="t-input t-autocomplete-native is-error"']
	])('has the arrow of Telar and not that of the browser, as far from its edge as the magnifier from the other: %s %s', async (theme, state) => {
		const browser = await engine.launch();
		try {
			const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 400 } });
			const select = `<select ${state.startsWith('class') ? state : `class="t-input t-autocomplete-native" ${state}`} aria-label="Ciudad"><option>Dolores Hidalgo Cuna de la Independencia Nacional</option></select>`;
			await page.setContent(`<style>${css}</style><div class="telar" data-theme="${theme}"><div class="t-affix t-affix--end"><svg class="t-ico" viewBox="0 -960 960 960"></svg>${select}<input class="t-input"></div><input class="t-input ${state.includes('is-error') ? 'is-error' : ''}" id="plain" ${state === 'disabled' ? state : ''}></div>`);
			const drawn = await page.locator('.t-affix').evaluate((affix) => {
				const [icon, field] = [affix.querySelector('svg')!, affix.querySelector('select')!];
				const [arrow, own, whole, box] = [getComputedStyle(affix, '::after'), getComputedStyle(field), affix.getBoundingClientRect(), icon.getBoundingClientRect()];
				return {
					appearance: own.appearance,
					border: own.borderColor === getComputedStyle(document.querySelector('#plain')!).borderColor,
					glyph: (arrow.maskImage || arrow.webkitMaskImage).includes('M480-344 240-584l56-56 184 184 184-184 56 56-240 240Z'),
					arrow: [arrow.right, arrow.top, arrow.width, arrow.height],
					icon: [box.left - whole.left, box.top - whole.top, box.width, box.height].map((one) => `${one}px`),
					sameColor: arrow.backgroundColor === getComputedStyle(icon).color,
					// A tap on it is a tap on the field
					taps: arrow.pointerEvents,
					// The name ends before it
					ends: [parseFloat(own.paddingRight) - parseFloat(arrow.right) - parseFloat(arrow.width) >= 12, own.textOverflow]
				};
			});
			expect(drawn).toEqual({ appearance: 'none', border: true, glyph: true, arrow: drawn.icon, icon: ['16px', '16px', '20px', '20px'], sameColor: true, taps: 'none', ends: [true, 'ellipsis'] });
		} finally {
			await browser.close();
		}
	});

	it('draws no arrow with a script', async () => {
		const browser = await engine.launch();
		try {
			const page = await browser.newPage();
			await page.setContent(`<style>${css}</style>${body}`);
			expect(await page.locator('.t-affix').evaluate((affix) => getComputedStyle(affix, '::after').content)).toBe('none');
		} finally {
			await browser.close();
		}
	});
});
