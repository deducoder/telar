import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { curve } from '../../../tests/browser/motion';

afterAll(closeHarness);

/** The fixture of a product that changes its mode inside `changeTheme`, open in `theme`. */
const open = (props: Record<string, string> = {}, options: { reducedMotion?: boolean } = {}) =>
	openFixture('ThemeChangeFixture', { width: 390, height: 844, touch: true, ...options, props }).then(async (page) => {
		await page.raw.waitForSelector('#mode');
		return page;
	});

/** One animation of the view transition: the pseudo-element it moves and what it does. */
type Move = { pseudo: string; duration: number; delay: number; easing: string; opacities: string[] };

/**
 * Presses the button of the page and tells, while the change lasts, every animation of the view transition it starts with what `<html>`
 * carries then, and, once it ends, what is left on `<html>` and the mode the page is in.
 */
const change = (page: Awaited<ReturnType<typeof open>>) =>
	page.raw.evaluate(async () => {
		const html = document.documentElement;
		const since = Number(document.timeline.currentTime);
		document.querySelector<HTMLElement>('#mode')!.click();
		let during: { moves: Move[]; attribute: boolean; easeIn: string; easeOut: string; base: string; stagger: string; theme: string | null } | undefined;
		for (let tries = 0; tries < 300 && !during; tries++) {
			// WebKit keeps the finished animations of an earlier change among those of the document, so only those started after the press count
			const found = document.getAnimations().filter((one) => (one.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition') && (one.startTime === null || Number(one.startTime) >= since));
			if (found.length && html.hasAttribute('data-t-theme'))
				during = {
					moves: found.map((one) => {
						const effect = one.effect as KeyframeEffect;
						return {
							pseudo: effect.pseudoElement!,
							duration: Number(effect.getTiming().duration),
							delay: Number(effect.getTiming().delay ?? 0),
							easing: String(effect.getKeyframes()[0].easing),
							opacities: effect.getKeyframes().map((frame) => String(frame.opacity))
						};
					}),
					attribute: true,
					easeIn: html.style.getPropertyValue('--ease-in').trim(),
					easeOut: html.style.getPropertyValue('--ease-out').trim(),
					base: html.style.getPropertyValue('--motion-base').trim(),
					stagger: html.style.getPropertyValue('--motion-stagger').trim(),
					theme: document.querySelector('.telar')!.getAttribute('data-theme')
				};
			else await new Promise((done) => requestAnimationFrame(done));
		}
		while (html.hasAttribute('data-t-theme')) await new Promise((done) => requestAnimationFrame(done));
		return {
			during,
			after: { named: [...document.querySelectorAll<SVGElement>('svg')].filter((icon) => icon.style.getPropertyValue('view-transition-name')).length, style: html.getAttribute('style') ?? '', theme: document.querySelector('.telar')!.getAttribute('data-theme'), applied: document.querySelector('#here')!.getAttribute('data-applied'), saved: localStorage.getItem('theme-change-fixture') }
		};
	});

describe('the change of mode with changeTheme', () => {
	it('fades the page of before out over the new one in 90 ms with --ease-in, and leaves nothing on <html> when it ends', async () => {
		const page = await open();
		try {
			const { during, after } = await change(page);
			const old = during!.moves.filter((one) => one.pseudo === '::view-transition-old(root)' && one.opacities.includes('0'));
			expect(old.map((one) => [one.duration, one.delay, one.opacities])).toEqual([[90, 0, ['1', '0']]]);
			expect(curve(old[0].easing)).toBe(curve(during!.easeIn));
			// The new page is already there, drawn as it is, and the mode changed inside the transition
			expect(during!.moves.filter((one) => one.pseudo === '::view-transition-new(root)' && one.opacities.includes('0'))).toEqual([]);
			expect(during!.theme).toBe('dark');
			expect(after).toEqual({ named: 0, style: '', theme: 'dark', applied: '1', saved: 'dark' });
		} finally {
			await page.close();
		}
	}, 60000);

	it('shrinks and fades the icon that leaves the button and grows the one that arrives, as the icons of the pill of a tab', async () => {
		const page = await open();
		try {
			const { during } = await change(page);
			const move = (pseudo: string) => during!.moves.filter((one) => one.pseudo === pseudo && one.opacities.includes('0'));
			const [out] = move('::view-transition-old(t-theme-old)');
			const [arrive] = move('::view-transition-new(t-theme-new)');
			expect([out.duration, out.delay, out.opacities]).toEqual([120, 0, ['1', '0']]);
			expect(curve(out.easing)).toBe(curve(during!.easeIn));
			expect([arrive.duration, arrive.delay, arrive.opacities]).toEqual([parseFloat(during!.base), parseFloat(during!.stagger), ['0', '1']]);
			expect(curve(arrive.easing)).toBe(curve(during!.easeOut));
			expect(move('::view-transition-new(t-theme-old)').concat(move('::view-transition-old(t-theme-new)'))).toEqual([]);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the mode at once, with no transition, when the person asked for less motion', async () => {
		const page = await open({}, { reducedMotion: true });
		try {
			const changed = await page.raw.evaluate(() => {
				document.querySelector<HTMLElement>('#mode')!.click();
				const now = { theme: document.querySelector('.telar')!.getAttribute('data-theme'), attribute: document.documentElement.hasAttribute('data-t-theme'), applied: document.querySelector('#here')!.getAttribute('data-applied') };
				// Looked at in every frame: a transition can also end before the page is quiet
				const seen = ((window as unknown as { __moving: Set<Animation> }).__moving = new Set());
				const look = () => {
					for (const one of document.getAnimations()) if ((one.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')) seen.add(one);
					requestAnimationFrame(look);
				};
				look();
				return now;
			});
			await page.quiet();
			const moving = await page.raw.evaluate(() => (window as unknown as { __moving: Set<Animation> }).__moving.size);
			expect({ now: changed, moving }).toEqual({ now: { theme: 'dark', attribute: false, applied: '1' }, moving: 0 });
			await page.raw.waitForFunction(() => localStorage.getItem('theme-change-fixture') === 'dark');
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the mode at once, once and saved, in a browser without view transitions', async () => {
		const page = await open({ novt: 'yes' });
		try {
			const changed = await page.raw.evaluate(() => {
				document.querySelector<HTMLElement>('#mode')!.click();
				return { theme: document.querySelector('.telar')!.getAttribute('data-theme'), attribute: document.documentElement.hasAttribute('data-t-theme'), applied: document.querySelector('#here')!.getAttribute('data-applied') };
			});
			expect(changed).toEqual({ theme: 'dark', attribute: false, applied: '1' });
			await page.raw.waitForFunction(() => localStorage.getItem('theme-change-fixture') === 'dark');
		} finally {
			await page.close();
		}
	}, 60000);
});
