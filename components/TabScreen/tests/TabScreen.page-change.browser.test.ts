import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { ANSWER } from '../../../tests/browser/product';
import { during } from '../../../tests/browser/during';
import { curve, sameCurve } from '../../../tests/browser/motion';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;

/** One animation of the view transition: the pseudo-element it moves and what it does. */
type Move = { pseudo: string; duration: number; delay: number; easing: string; frames: { transform?: string; opacity?: string; width?: string }[] };

/** The fixture of a tab screen whose router changes the page inside `changePage`, open on the tab `hash`. */
const open = (start: string, options: { reducedMotion?: boolean; props?: Record<string, string> } = {}) =>
	openFixture('PageChangeFixture', { ...phone, ...options, props: { start, ...options.props } }).then(async (page) => {
		await page.raw.waitForFunction((start) => document.querySelector('#here')?.textContent?.includes(start), start);
		return page;
	});

/**
 * Does `act` in the page (a tap on a tab, Atrás or a link) and tells every animation of the view transition it starts, and the
 * curves of the tokens to compare them with.
 */
// WebKit keeps the finished animations of an earlier change among those of the document, so only those started after the act count
const moves = (page: FixturePage, act: string) =>
	page.raw.evaluate(async (act) => {
		const since = Number(document.timeline.currentTime);
		new Function(act)();
		for (let tries = 0; tries < 300; tries++) {
			const found = document.getAnimations().filter((one) => (one.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition') && (one.startTime === null || Number(one.startTime) >= since));
			// Only those of the change this act starts, once it has started
			if (found.length && document.documentElement.hasAttribute('data-t-change'))
				return {
					moves: found.map((one) => {
						const effect = one.effect as KeyframeEffect;
						const frames = effect.getKeyframes();
						return {
							pseudo: effect.pseudoElement!,
							duration: Number(effect.getTiming().duration),
							delay: effect.getTiming().delay ?? 0,
							easing: String(frames[0].easing),
							frames: frames.map(({ transform, opacity, width }) => ({ transform: transform as string | undefined, opacity: opacity as string | undefined, width: width as string | undefined }))
						};
					}),
					// How far the old page is drawn from the new one: where it was scrolled to
					from: getComputedStyle(document.documentElement, '::view-transition-old(t-page)').translate,
					tokens: Object.fromEntries(['--ease-in', '--ease-out', '--spring'].map((name) => [name, getComputedStyle(document.documentElement).getPropertyValue(name).trim()]))
				};
			await new Promise((done) => requestAnimationFrame(done));
		}
		throw new Error('the change never starts');
	}, act);

/** The animations of one pseudo-element, without the blending the browser adds to every image. */
const of = (all: Move[], pseudo: string) => all.filter((one) => one.pseudo === pseudo && one.frames.some((frame) => frame.transform || frame.opacity || frame.width));

const tapTab = (label: string) => `document.querySelector('.t-tabbar a[href="#${label}"]').click()`;

describe('the change between tabs of TabScreen', () => {
	it('leaves the page as it was, with no error and no name left on it, when the navigation does not complete', async () => {
		const page = await open('Inicio', { props: { fail: 'yes' } });
		try {
			await page.raw.evaluate(async () => {
				const errors: string[] = ((window as unknown as { __errors: string[] }).__errors = []);
				addEventListener('unhandledrejection', (event) => errors.push(String(event.reason)));
				const html = document.documentElement;
				const ended = new Promise<void>((done) => new MutationObserver(() => html.hasAttribute('data-t-change') || done()).observe(html, { attributes: true, attributeFilter: ['data-t-change'] }));
				document.querySelector<HTMLElement>('.t-tabbar a[href="#Elementos"]')!.click();
				await ended;
			});
			await page.quiet();
			const left = await page.raw.evaluate(() => {
				const named = [...document.querySelectorAll<HTMLElement | SVGElement>('*')].filter((one) => one.style?.getPropertyValue('view-transition-name'));
				return { errors: (window as unknown as { __errors: string[] }).__errors, named: named.length, here: document.querySelector('#here')!.textContent, style: document.documentElement.getAttribute('style') };
			});
			expect(left).toEqual({ errors: [], named: 0, here: 'Estás en Inicio.', style: '' });
		} finally {
			await page.close();
		}
	}, 60000);

	it('draws the old page where it was scrolled to, and only shows the new pill when the old one was scrolled away', async () => {
		const page = await open('Inicio', { props: { long: 'yes' } });
		try {
			await page.raw.evaluate(() => scrollTo(0, 2000));
			const { moves: all, from } = await moves(page, tapTab('Elementos'));
			expect(from).toBe('0px -2000px');
			expect(all.filter((one) => /\((t-headpill|t-act-)/.test(one.pseudo) && !one.pseudo.startsWith('::view-transition-new(t-headpill)'))).toEqual([]);
			expect(of(all, '::view-transition-new(t-headpill)').map((one) => [one.duration, one.delay])).toEqual([[200, 90]]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('writes the rules of the icons apart, so a browser without classes of view transitions still keeps those of the page and the pill', async () => {
		const page = await open('Inicio');
		try {
			const mixed = await page.raw.evaluate(() => {
				const rules = (list: CSSRuleList): CSSStyleRule[] => [...list].flatMap((rule) => (rule instanceof CSSStyleRule ? [rule] : 'cssRules' in rule ? rules((rule as CSSGroupingRule).cssRules) : []));
				// A sheet of another origin, as that of a font, keeps its rules to itself
				const readable = (sheet: CSSStyleSheet) => {
					try {
						return [...rules(sheet.cssRules)];
					} catch {
						return [];
					}
				};
				return [...document.styleSheets].flatMap(readable).map((rule) => rule.selectorText).filter((text) => text.includes('.t-act)') && /\((t-page|t-headpill|t-tabbar|root)\)/.test(text));
			});
			expect(mixed).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [from, to, side] of [
		['Inicio', 'Elementos', 1],
		['Cuenta', 'Elementos', -1]
	] as const) {
		it(`fades the page out to the other side and brings the new one 24 from the side of its tab, never over each other, from ${from} to ${to}`, async () => {
			const page = await open(from);
			try {
				const { moves: all, tokens } = await moves(page, tapTab(to));
				const [old] = of(all, '::view-transition-old(t-page)');
				const [next] = of(all, '::view-transition-new(t-page)');
				expect(old.frames.map((frame) => [frame.transform, frame.opacity])).toEqual([
					['none', '1'],
					[`translateX(${-side * 12}px)`, '0']
				]);
				expect([old.duration, old.delay]).toEqual([90, 0]);
				expect(curve(old.easing)).toBe(curve(tokens['--ease-in']));
				expect(next.frames.map((frame) => [frame.transform, frame.opacity])).toEqual([
					[`translateX(${side * 24}px)`, '0'],
					['none', '1']
				]);
				// It starts when the old one is gone
				expect([next.duration, next.delay]).toEqual([210, 90]);
				expect(curve(next.easing)).toBe(curve(tokens['--ease-out']));
				await page.raw.waitForFunction((to) => document.querySelector('#here')!.textContent!.includes(to), to);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the tab bar still while its mark slides to the new tab, as when the page does not change', async () => {
		const page = await open('Inicio');
		try {
			const { moves: all } = await moves(page, tapTab('Cuenta'));
			// The bar is the new one from the first frame: no move, no fade
			expect(all.filter((one) => one.pseudo.endsWith('(t-tabbar)')).map((one) => one.duration)).toEqual(expect.arrayContaining([0]));
			expect(all.filter((one) => one.pseudo.endsWith('(t-tabbar)') && one.duration > 0)).toEqual([]);
			// Its mark slides live, both edges toward the new tab
			const sliding = await page.raw.evaluate(() =>
				document
					.querySelector('.t-tabbar-ind')!
					.getAnimations()
					.map((one) => (one as CSSTransition).transitionProperty)
					.sort()
			);
			expect(sliding).toEqual(['--t-l', '--t-r']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('reshapes the action pill in its place with the spring of the tab bar, from two actions to one', async () => {
		const page = await open('Inicio');
		try {
			const { moves: all, tokens } = await moves(page, tapTab('Elementos'));
			// The pill stays in its place and goes from its two buttons to the round one with the spring, drawn with its veil
			const [pill] = all.filter((one) => one.pseudo === '::view-transition-group(t-headpill)');
			expect([pill.frames[0].width, pill.frames.at(-1)!.width, pill.duration]).toEqual(['96px', '44px', 400]);
			expect(sameCurve(pill.easing, tokens['--spring'])).toBe(true);
			const drawn = await page.raw.evaluate(() => {
				const of = (pseudo: string) => getComputedStyle(document.documentElement, pseudo);
				return { veil: of('::view-transition-group(t-headpill)').backgroundColor, old: of('::view-transition-old(t-headpill)').display, next: of('::view-transition-new(t-headpill)').display };
			});
			expect(drawn.veil).not.toBe('rgba(0, 0, 0, 0)');
			expect([drawn.old, drawn.next]).toEqual(['none', 'none']);
			// The icon that is on both pages slides to its place with the same spring; the one that goes shrinks and fades
			const icons = all.filter((one) => /\(t-act-/.test(one.pseudo));
			const slides = icons.filter((one) => one.pseudo.startsWith('::view-transition-group('));
			const kept = slides.find((one) => one.frames.some((frame) => frame.transform && frame.transform !== 'none'))!;
			expect(kept.duration).toBe(400);
			expect(sameCurve(kept.easing, tokens['--spring'])).toBe(true);
			const gone = of(icons, icons.find((one) => one.pseudo.startsWith('::view-transition-old(') && one.duration === 120)?.pseudo ?? '');
			expect(gone.map((one) => one.frames.map((frame) => [frame.transform, frame.opacity]))).toEqual([
				[
					['none', '1'],
					['scale(0.6)', '0']
				]
			]);
			expect(curve(gone[0].easing)).toBe(curve(tokens['--ease-in']));
		} finally {
			await page.close();
		}
	}, 60000);

	it('grows the icon that arrives in the pill after the stagger, from one action to two', async () => {
		const page = await open('Elementos');
		try {
			const { moves: all, tokens } = await moves(page, tapTab('Inicio'));
			const [pill] = all.filter((one) => one.pseudo === '::view-transition-group(t-headpill)');
			expect([pill.frames[0].width, pill.frames.at(-1)!.width]).toEqual(['44px', '96px']);
			const arriving = all.filter((one) => /^::view-transition-new\(t-act-/.test(one.pseudo) && one.delay === 80);
			expect(arriving.map((one) => [one.duration, one.frames.map((frame) => [frame.transform, frame.opacity])])).toEqual([
				[
					200,
					[
						['scale(0.6)', '0'],
						['none', '1']
					]
				]
			]);
			expect(curve(arriving[0].easing)).toBe(curve(tokens['--ease-out']));
		} finally {
			await page.close();
		}
	}, 60000);

	it('fades the pill in its place, with no change of size, when the new page has no actions', async () => {
		const page = await open('Elementos');
		try {
			const { moves: all, tokens } = await moves(page, tapTab('Cuenta'));
			expect(all.filter((one) => one.pseudo.startsWith('::view-transition-group(') && one.frames.some((frame) => frame.width) && one.pseudo.includes('t-headpill'))).toEqual([]);
			// The pill and its icon go as one: they fade where they are, faster than the page arrives
			const fading = all.filter((one) => /^::view-transition-old\((t-headpill|t-act-)/.test(one.pseudo) && one.frames.some((frame) => frame.opacity));
			expect(fading.length).toBe(2);
			for (const one of fading) {
				expect([one.duration, one.frames.map((frame) => [frame.transform ?? 'none', frame.opacity])], one.pseudo).toEqual([
					120,
					[
						['none', '1'],
						['none', '0']
					]
				]);
				expect(curve(one.easing)).toBe(curve(tokens['--ease-in']));
			}
			expect(all.filter((one) => /^::view-transition-group\(t-act-/.test(one.pseudo) && one.duration > 0)).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('shows the pill already with its size when the page it comes from has no actions', async () => {
		const page = await open('Cuenta');
		try {
			const { moves: all, tokens } = await moves(page, tapTab('Inicio'));
			expect(all.filter((one) => one.pseudo === '::view-transition-group(t-headpill)' && one.frames.some((frame) => frame.width))).toEqual([]);
			// Its icons come inside it, not on their own
			expect(all.filter((one) => one.pseudo.includes('(t-act-'))).toEqual([]);
			const [shown] = of(all, '::view-transition-new(t-headpill)');
			expect([shown.duration, shown.delay, shown.frames.map((frame) => [frame.transform ?? 'none', frame.opacity])]).toEqual([
				200,
				90,
				[
					['none', '0'],
					['none', '1']
				]
			]);
			expect(curve(shown.easing)).toBe(curve(tokens['--ease-out']));
		} finally {
			await page.close();
		}
	}, 60000);

	for (const [way, act, to] of [
		['Atrás of the browser', 'history.back()', 'Inicio'],
		['a link in the page', "document.querySelector('#link').click()", 'Cuenta']
	] as const) {
		it(`only fades the page, with no step to a side, when a tab is reached with ${way}, while the pill and the mark move as with a tap`, async () => {
			const page = await open('Inicio');
			try {
				// First to Elementos with a tap, which the next change must not take as its own
				await moves(page, tapTab('Elementos'));
				await page.raw.waitForFunction(atRest);
				expect(await page.raw.evaluate(() => document.documentElement.hasAttribute('data-t-change'))).toBe(false);
				const { moves: all } = await moves(page, act);
				const [old] = of(all, '::view-transition-old(t-page)');
				const [next] = of(all, '::view-transition-new(t-page)');
				expect(old.frames.map((frame) => [frame.transform, frame.opacity])).toEqual([
					[undefined, '1'],
					[undefined, '0']
				]);
				expect(next.frames.map((frame) => [frame.transform, frame.opacity])).toEqual([
					[undefined, '0'],
					[undefined, '1']
				]);
				expect([old.duration, next.duration, next.delay]).toEqual([90, 210, 90]);
				// The pill does what it does with a tap: it reshapes to Inicio, it fades on its way to Cuenta
				if (to === 'Inicio') expect(all.some((one) => one.pseudo === '::view-transition-group(t-headpill)' && one.duration === 400)).toBe(true);
				else expect(of(all, '::view-transition-old(t-headpill)').map((one) => one.duration)).toEqual([120]);
				expect(await page.raw.evaluate(() => document.querySelector('.t-tabbar-ind')!.getAnimations().length)).toBe(2);
				await page.raw.waitForFunction((to) => document.querySelector('#here')!.textContent!.includes(to), to);
			} finally {
				await page.close();
			}
		}, 60000);

		it(`only fades the page when ${way} comes right after a tap on the current tab`, async () => {
			const page = await open('Elementos');
			try {
				// A tap on the tab that is already open starts no change, so the next one is not a step
				await page.raw.evaluate(() => (document.querySelector('.t-tabbar a[aria-current="page"]') as HTMLElement).click());
				const { moves: all } = await moves(page, act === 'history.back()' ? "location.hash = '#Inicio'" : act);
				expect(of(all, '::view-transition-new(t-page)')[0].frames[0].transform).toBeUndefined();
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the step when something else is tapped while the page of the tab takes long to load', async () => {
		const page = await open('Inicio', { props: { held: 'yes' } });
		try {
			await page.raw.evaluate((tap) => {
				new Function(tap)();
				document.querySelector<HTMLElement>('#here')!.click();
			}, tapTab('Elementos'));
			await page.quiet();
			const { moves: all } = await moves(page, ANSWER);
			expect(of(all, '::view-transition-new(t-page)')[0].frames[0].transform).toBe('translateX(24px)');
		} finally {
			await page.close();
		}
	}, 60000);

	it('only fades when a link leads where a tab was tapped that never changed the page', async () => {
		const page = await open('Inicio');
		try {
			// The product stops the navigation of the tap, as one that guards unsaved changes, so that step is never used
			await page.raw.evaluate(() => {
				addEventListener('click', (event) => event.preventDefault(), { capture: true, once: true });
				document.querySelector<HTMLElement>('.t-tabbar a[href="#Cuenta"]')!.click();
			});
			const { moves: all } = await moves(page, "document.querySelector('#link').click()");
			expect(of(all, '::view-transition-new(t-page)')[0].frames[0].transform).toBeUndefined();
		} finally {
			await page.close();
		}
	}, 60000);

	it('with less motion, only fades the page shortly and gives the pill its size at once', async () => {
		const page = await open('Inicio', { reducedMotion: true });
		try {
			const fast = await page.raw.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.t-screen')!).getPropertyValue('--motion-fast')));
			const { moves: all } = await moves(page, tapTab('Elementos'));
			const page_ = ['::view-transition-old(t-page)', '::view-transition-new(t-page)'].map((pseudo) => of(all, pseudo)[0]);
			for (const one of page_) {
				expect(one.frames.every((frame) => frame.transform === undefined), one.pseudo).toBe(true);
				expect([one.duration, one.delay], one.pseudo).toEqual([fast, 0]);
			}
			// No spring and no growing: the pill and its icons are the new ones at once
			const pill = all.filter((one) => one.pseudo.includes('(t-headpill)') || one.pseudo.includes('(t-act-'));
			expect(pill.length).toBeGreaterThan(0);
			for (const one of pill) expect([one.duration, one.delay], one.pseudo).toEqual([0, 0]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the page with no animation in a browser without view transitions', async () => {
		const page = await open('Inicio', { props: { novt: 'yes' } });
		try {
			const all = await during<string[]>(page, `() => { ${tapTab('Elementos')}; }`, `() => document.getAnimations().map((one) => one.effect.pseudoElement).filter((pseudo) => pseudo?.startsWith('::view-transition'))`);
			expect(all.flat()).toEqual([]);
			expect(await page.raw.evaluate(() => [document.querySelector('#here')!.textContent, document.documentElement.hasAttribute('data-t-change'), document.documentElement.getAttribute('style')])).toEqual(['Estás en Elementos.', false, null]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('moves only the icons in view, and none of the menu that is closed', async () => {
		const page = await open('Inicio', { props: { list: 'yes' } });
		try {
			const { moves: all } = await moves(page, tapTab('Elementos'));
			// The one that stays, the one that leaves and the one that opens the menu
			expect(new Set(all.map((one) => /\((t-act-[^)]+)\)/.exec(one.pseudo)?.[1]).filter(Boolean)).size).toBe(3);
		} finally {
			await page.close();
		}
	});
});
