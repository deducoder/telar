import { PNG } from 'pngjs';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../tests/browser/harness';

afterAll(closeHarness);

type Color = [number, number, number];
const near = (one: Color, other: Color) => one.every((part, i) => Math.abs(part - other[i]) < 24);

/** What the screen shows of an element, with `around` more pixels on each side. */
async function seen(page: FixturePage, id: string, around = 0) {
	await page.raw.locator(`#${id}`).scrollIntoViewIfNeeded();
	const { left, top, width, height } = await page.rect(`#${id}`);
	const clip = { x: Math.round(left) - around, y: Math.round(top) - around, width: Math.round(width) + around * 2, height: Math.round(height) + around * 2 };
	const image = PNG.sync.read(await page.raw.screenshot({ clip, animations: 'disabled', caret: 'hide' }));
	const at = (x: number, y: number): Color => [...image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 3)] as Color;
	const pixels = Array.from({ length: image.width * image.height }, (_, i) => at(i % image.width, Math.floor(i / image.width)));
	return { image, at, share: (color: Color) => pixels.filter((one) => near(one, color)).length / pixels.length };
}
type Seen = Awaited<ReturnType<typeof seen>>;

/** How many pixels are another color between two elements of the same size. */
function apart(one: Seen, other: Seen): number {
	expect([one.image.width, one.image.height]).toEqual([other.image.width, other.image.height]);
	let count = 0;
	for (let y = 0; y < one.image.height; y++) for (let x = 0; x < one.image.width; x++) if (!near(one.at(x, y), other.at(x, y))) count++;
	return count;
}

/** A color the system gives, as the page computes it for a text. */
const system = (page: FixturePage, name: string) =>
	page.raw.evaluate((name) => {
		const probe = document.body.appendChild(document.createElement('i'));
		probe.style.cssText = `forced-color-adjust:none;color:${name}`;
		const { color } = getComputedStyle(probe);
		probe.remove();
		return color;
	}, name);

/** The same color as it is seen on the page: the highlight of Chromium lets a part of what is under it through. */
async function painted(page: FixturePage, name: string): Promise<Color> {
	await page.raw.evaluate((name) => {
		const probe = document.body.appendChild(document.createElement('i'));
		probe.id = 'probe';
		probe.style.cssText = `forced-color-adjust:none;position:fixed;top:0;left:0;width:8px;height:8px;background:linear-gradient(${name},${name}) Canvas`;
	}, name);
	const { at } = await seen(page, 'probe');
	await page.raw.evaluate(() => document.getElementById('probe')!.remove());
	return at(4, 4);
}

// WebKit has no forced colors to emulate
describe.skipIf(currentEngine() === 'webkit')('with forced colors', () => {
	// The page keeps the mode it had: the colors of the system are light on a dark page and dark on a light one too
	for (const [scheme, theme] of [['light', 'light'], ['dark', 'dark'], ['dark', 'light'], ['light', 'dark']] as const) {
		describe(`${scheme} on a ${theme} page`, () => {
			let page: FixturePage;
			let canvas: Color, text: Color, highlight: Color, gray: Color;
			beforeEach(async () => {
				page = await openFixture('ForcedColorsFixture', { theme, width: 420, height: 900, reducedMotion: true, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: scheme }) });
				canvas = await painted(page, 'Canvas');
				text = await painted(page, 'CanvasText');
				highlight = await painted(page, 'Highlight');
				gray = await painted(page, 'GrayText');
			});
			afterEach(() => page.close());

			it('shows the shape of every piece drawn with a background or a shadow', async () => {
				const lost: string[] = [];
				for (const id of ['switch-off', 'switch-on', 'switch-off-disabled', 'meter-empty', 'pill', 'badge', 'iconbtn', 'day', 'seg', 'tile', 'choice', 'stepper', 'stepper-field', 'code', 'card', 'row', 'row-link', 'group', 'notice', 'toast', 'skel', 'photo-empty', 'upload', 'codeblock', 'sidenav', 'sidepanel', 'sheet', 'dialog', 'menu', 'swatch', 'notice-button', 'li-card', 'crop-view', 'steps-box', 'page-step', 'opens', 'wrow', 'headpill', 'header', 'tip', 'foot', 'tabbar-badge', 'sidenav-collapsed', 'week-day', 'week-ev', 'search', 'tocrow']) {
					const { image, at } = await seen(page, id, 1);
					const middle = Math.floor(image.height / 2);
					// The three pixels at each side: the one out of the box and the first two in it
					const edge = (from: number) => [0, 1, 2].some((x) => !near(at(from + x, middle), canvas));
					if (!edge(0) || !edge(image.width - 3)) lost.push(id);
				}
				expect(lost).toEqual([]);
			});

			it('tells the states of a piece apart', async () => {
				const same: string[] = [];
				for (const [one, other] of [
					['switch-off', 'switch-on'], ['switch-off', 'switch-off-disabled'], ['switch-on', 'switch-on-disabled'], ['switch-off-disabled', 'switch-on-disabled'],
					['check-off', 'check-on'], ['check-off', 'check-some'], ['check-on', 'check-some'], ['check-off', 'check-wrong'], ['check-on', 'check-on-disabled'], ['radio-on', 'radio-on-disabled'],
					['meter-empty', 'meter-half'], ['meter-half', 'meter-full'], ['steps-done', 'steps-next'], ['steps-done', 'steps-stop'], ['step-done', 'step-next'], ['segs-one', 'segs-none'],
					['day', 'day-on'], ['tile', 'tile-on'], ['choice', 'choice-on'], ['input', 'input-wrong'], ['stepper', 'stepper-wrong'],
					['nav', 'nav-on'], ['option', 'option-on'], ['cal-day', 'cal-on'], ['cal-day', 'cal-today'], ['swatch', 'swatch-on'],
					['code-one', 'code-one-is-ok'], ['code-one-is-ok', 'code-one-is-error'], ['stepper-one', 'stepper-one-is-ok'], ['stepper-one-is-ok', 'stepper-one-is-error'], ['input-one', 'input-one-is-ok'], ['input-one-is-ok', 'input-one-is-error'],
					['vstep-done', 'vstep-next'], ['opens', 'opens-on'], ['progress-empty', 'progress-half'], ['wrow', 'wrow-on'], ['toc', 'toc-on'], ['week-day-off', 'week-day']
				]) {
					const around = one === 'swatch' ? 6 : 0;
					if (apart(await seen(page, one, around), await seen(page, other, around)) < 30) same.push(`${one} and ${other}`);
				}
				expect(same).toEqual([]);
			});

			it('fills what is chosen with the highlight of the system and leaves its text readable on it', async () => {
				const [on, onText] = [await painted(page, 'HighlightText'), await system(page, 'HighlightText')];
				for (const id of ['pill-on', 'day-on', 'seg-button-on', 'nav-on', 'option-on', 'cal-on', 'tab-on', 'page-on', 'code-tab-on', 'palette-on', 'header-on', 'week-today']) {
					const { share } = await seen(page, id);
					expect(share(highlight), id).toBeGreaterThan(0.35);
					expect(share(on), id).toBeGreaterThan(0.005);
					// A band of the page behind the text would hide it
					expect(await page.raw.locator(`#${id}`).evaluate((el) => getComputedStyle(el.querySelector('mark') ?? el).color), id).toBe(onText);
				}
				// All but the letters, which take more or less of it with each font
				for (const id of ['pill-on', 'nav-on']) expect((await seen(page, id)).share(highlight), id).toBeGreaterThan(0.65);
			});

			it('keeps the highlight of what is chosen under the pointer', async () => {
				for (const id of ['switch-on', 'pill-on', 'day-on', 'seg-button-on', 'nav-on', 'cal-on', 'tab-on', 'page-on', 'code-tab-on', 'header-on']) {
					await page.raw.locator(`#${id}`).hover();
					await page.settled();
					expect((await seen(page, id)).share(highlight), id).toBeGreaterThan(0.4);
				}
			});

			it('shows how far a bar goes', async () => {
				const { image, at } = await seen(page, 'meter-half');
				const middle = Math.floor(image.height / 2);
				expect(near(at(Math.round(image.width * 0.25), middle), highlight)).toBe(true);
				expect(near(at(Math.round(image.width * 0.75), middle), canvas)).toBe(true);
			});

			it('draws what is off with the gray of the system', async () => {
				for (const id of ['switch-off-disabled', 'switch-on-disabled', 'check-on-disabled', 'radio-on-disabled', 'pill-disabled']) expect((await seen(page, id)).share(gray), id).toBeGreaterThan(0.03);
				// Only a text: how much of its thin strokes is the whole color depends on the font
				const off = await system(page, 'GrayText');
				for (const id of ['line-off', 'dl-row-off'])
					expect(
						await page.raw.locator(`#${id} span`).evaluate((el, id) => {
							let seen = 1;
							for (let one: Element | null = el; one; one = one.parentElement) seen *= Number(getComputedStyle(one).opacity);
							return [id, getComputedStyle(el).color, seen];
						}, id)
					).toEqual([id, off, 1]);
			});

			it('shows where the focus is', async () => {
				for (const [id, target] of [['input', 'input'], ['stepper-field', 'stepper-field input'], ['link', 'link'], ['row-link', 'row-link'], ['line-check', 'line-check input'], ['dl-row', 'dl-row'], ['switch-on', 'switch-on'], ['pill-on', 'pill-on'], ['row-open', 'row-open button']]) {
					await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
					const rest = await seen(page, id, 4);
					// The keyboard was the last to act, so the focus is one that shows
					await page.raw.keyboard.press('Shift');
					await page.raw.locator(`#${target}`).focus();
					await page.settled();
					expect(apart(rest, await seen(page, id, 4)), id).toBeGreaterThan(80);
				}
			});

			it('shows the focus of a field with an answer with the highlight of the system, as in the rest', async () => {
				const mark = await system(page, 'Highlight');
				await page.raw.keyboard.press('Shift');
				for (const [id, target] of [['input', 'input'], ['input-wrong', 'input-wrong'], ['input-one-is-ok', 'input-one-is-ok'], ['stepper-field-wrong', 'stepper-field-wrong input']]) {
					await page.raw.locator(`#${target}`).focus();
					const { outlineColor, outlineWidth } = await page.style(`#${id}`, ['outlineColor', 'outlineWidth']);
					expect([outlineColor, outlineWidth], id).toEqual([mark, '2px']);
				}
			});

			it('fills a marked box that has an error with the highlight of the system', async () => {
				expect((await seen(page, 'check-on-wrong')).share(highlight)).toBeGreaterThan(0.35);
			});

			it('parts the lines of a list', async () => {
				for (const id of ['line', 'dl-row', 'srow', 'dl-pair', 'meters']) {
					const { image, at } = await seen(page, id);
					expect(near(at(Math.floor(image.width / 2), 0), canvas), id).toBe(false);
				}
			});

			it('leaves the chosen time, the typed part of an option and a color to choose in sight', async () => {
				expect((await seen(page, 'time')).share(text)).toBeGreaterThan(0.003);
				const mark = await page.raw.locator('#option mark').evaluate((el) => getComputedStyle(el).color);
				expect(mark).toBe(await system(page, 'ButtonText'));
				expect((await seen(page, 'swatch')).share([184, 38, 31])).toBeGreaterThan(0.6);
			});

			it('leaves the dashed line of what was removed from a list of cards', async () => {
				const { image, at } = await seen(page, 'li-removed');
				const line = Array.from({ length: image.width - 80 }, (_, x) => !near(at(x + 40, 0), canvas));
				expect(line).toContain(true);
				expect(line).toContain(false);
			});

			it('leaves the dot that parts the status from the rest of a subtitle', async () => {
				await page.raw.addStyleTag({ content: ':is(#sheet-sub,#card-sub)>:not(.t-sheet-sub-sep,.t-card-sub-sep){visibility:hidden}' });
				for (const id of ['sheet-sub', 'card-sub']) expect((await seen(page, id)).share(canvas), id).toBeLessThan(1);
			});

			it('gives an edge to the name a status with no text shows under the pointer', async () => {
				await page.raw.locator('#badge-compact').hover();
				await page.settled();
				const { image, at } = await seen(page, 'badge-compact', 8);
				// The name ends 4 above the status
				expect(near(at(Math.floor(image.width / 2), 3), canvas)).toBe(false);
			});

			it('draws the small marks: the handle of a sheet, the dots of a row of cards, the current box of a code, the current section, the hour it is and the circle of a crop', async () => {
				for (const id of ['grab', 'dot']) expect((await seen(page, id)).share(text), id).toBeGreaterThan(0.5);
				expect((await seen(page, 'dot-other')).share(gray)).toBeGreaterThan(0.2);
				for (const id of ['code-on', 'week-now']) expect((await seen(page, id)).share(highlight), id).toBeGreaterThan(0.05);
				const toc = await seen(page, 'toc-on');
				expect(near(toc.at(3, Math.floor(toc.image.height / 2)), highlight)).toBe(true);
				const ring = await seen(page, 'crop-ring', 2);
				expect(near(ring.at(1, Math.floor(ring.image.height / 2)), text)).toBe(true);
			});

			it('leaves only the line of a group in a folded navigation, without the name that does not fit', async () => {
				const { image, share } = await seen(page, 'nav-group');
				const drawn = (1 - share(canvas)) * image.width * image.height;
				expect(drawn).toBeGreaterThan(12);
				expect(drawn).toBeLessThan(40);
			});

			it('paints an icon with the color of the text beside it', async () => {
				for (const id of ['notice', 'toast', 'iconbtn', 'stepper button']) {
					const [icon, beside] = await page.raw.locator(`#${id}`).evaluate((el) => [getComputedStyle(el.querySelector('.t-ico')!).fill, getComputedStyle(el).color]);
					expect(icon, id).toBe(beside);
				}
			});

			it('keeps the stretch of the ring apart from its path while something waits, so it is seen to turn', async () => {
				const { image, at } = await seen(page, 'spin');
				const middle = Math.floor(image.height / 2);
				const [path, stretch] = [at(3, middle), at(image.width - 3, middle)];
				expect(near(path, canvas)).toBe(false);
				expect(near(stretch, canvas)).toBe(false);
				expect(near(path, stretch)).toBe(false);
			});
		});
	}
});

describe('without forced colors', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`draws every piece as if the rules of forced colors were not there (${theme})`, async () => {
			const page = await openFixture('ForcedColorsFixture', { theme, width: 420, height: 900, reducedMotion: true });
			try {
				const photo = () => page.raw.screenshot({ fullPage: true, animations: 'disabled', caret: 'hide' });
				const before = await photo();
				const removed = await page.evaluate(() => {
					let count = 0;
					const clean = (owner: CSSStyleSheet | CSSGroupingRule) => {
						for (let i = owner.cssRules.length - 1; i >= 0; i--) {
							const rule = owner.cssRules[i];
							if (rule instanceof CSSMediaRule && rule.conditionText.includes('forced-colors')) {
								owner.deleteRule(i);
								count++;
							} else if (rule instanceof CSSGroupingRule && !(rule instanceof CSSStyleRule)) clean(rule);
						}
					};
					// The families come from another address, whose rules a page cannot read
					for (const sheet of document.styleSheets) if (!sheet.href) clean(sheet);
					return count;
				});
				expect(removed).toBeGreaterThan(50);
				expect((await photo()).equals(before)).toBe(true);
			} finally {
				await page.close();
			}
		});
	}
});
