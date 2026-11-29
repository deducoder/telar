import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import { ALLOWED_KEYFRAME } from '../../../tests/repo/motion';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

interface Run {
	animations: { duration: number; easing: string; properties: string[] }[];
	first: { clip: string; width: number; next: number };
	last: { clip: string; width: number; next: number };
	rest: { clip: string; width: number; next: number; inline: string };
}

/** Clicks the top button, pauses what the navigation animates and reads the first frame, the last one and the rest. The first frame arrives \`stall\` ms late. */
const toggle = (stall: number) => `(async () => {
	const nav = document.querySelector('.t-sidenav');
	const read = () => ({
		clip: getComputedStyle(nav).clipPath,
		width: nav.getBoundingClientRect().width,
		next: document.querySelector('#rest').getBoundingClientRect().left
	});
	const frame = () => new Promise((resolve) => requestAnimationFrame(resolve));
	const folding = () => nav.getAnimations().filter((animation) => animation.effect.getKeyframes().length > 0);
	document.querySelector('.t-sidenav-id > button').click();
	// The clip is held as soon as the navigation makes it, before any frame: a late frame cannot find it already ended
	for (let turn = 0; turn < 200 && !folding().length; turn++) await Promise.resolve();
	if (!folding().length) await new Promise((resolve) => setTimeout(resolve, 20));
	const running = folding();
	const animations = [];
	for (const animation of running) {
		animation.pause();
		animation.currentTime = 0;
		const keys = new Set(animation.effect.getKeyframes().flatMap((key) => Object.keys(key)));
		for (const name of ['offset', 'computedOffset', 'easing', 'composite']) keys.delete(name);
		const timing = animation.effect.getTiming();
		animations.push({ duration: timing.duration, easing: timing.easing, properties: [...keys] });
	}
	if (${stall}) await new Promise((resolve) => setTimeout(resolve, ${stall}));
	await frame();
	const first = read();
	for (const animation of running) animation.currentTime = animation.effect.getTiming().duration;
	await frame();
	const last = read();
	for (const animation of running) animation.finish();
	await frame();
	return { animations, first, last, rest: { ...read(), inline: nav.getAttribute('style') ?? '' } };
})()`;

/** The right side of an `inset(...)`, as the browser writes it with one to four values. */
function cut(clip: string): number {
	const values = clip.match(/inset\(([^)]*?)(?: round|\))/)![1].trim().split(/\s+/).map(parseFloat);
	return values[1] ?? values[0];
}

const run = async (page: Page, stall = 0) => (await page.raw.evaluate(toggle(stall))) as Run;
const options = { width: 1440, height: 900 } as const;

describe('SideNav motion', () => {
	it('declares no transition: its width is never animated', async () => {
		const page = await openFixture('SideNavFixture', { ...options, props: { collapsed: '0' } });
		try {
			const style = await page.style('.t-sidenav', ['transitionProperty', 'transitionDuration']);
			expect(style.transitionDuration).toBe('0s');
		} finally {
			await page.close();
		}
	});

	it('folds by a clip of 200 ms that shrinks from 248 to 72, with the layout at 72 from the first frame', async () => {
		const page = await openFixture('SideNavFixture', { ...options, props: { collapsed: '0' } });
		try {
			const folded = await run(page);
			expect(folded.animations).toEqual([{ duration: 200, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', properties: ['clipPath'] }]);
			for (const property of folded.animations.flatMap((animation) => animation.properties)) expect(ALLOWED_KEYFRAME).toContain(property);
			// The first frame looks as it did: 248 wide and nothing cut; the content beside it is already where it ends up.
			expect(folded.first.width).toBe(248);
			expect(cut(folded.first.clip)).toBe(0);
			expect(folded.first.next).toBe(16 + 72);
			// The last frame is the 72 column, and the frame after it is the same one with no clip and no held width.
			expect(cut(folded.last.clip)).toBe(176);
			expect(folded.rest.width).toBe(72);
			expect(folded.rest.clip).toBe('none');
			expect(folded.rest.inline).not.toMatch(/width|margin/);
			expect(folded.rest.next).toBe(16 + 72);
		} finally {
			await page.close();
		}
	});

	it('opens by a clip of 200 ms that grows from 72 to 248, with the layout at 248 from the first frame', async () => {
		const page = await openFixture('SideNavFixture', { ...options, props: { collapsed: '1' } });
		try {
			const opened = await run(page);
			expect(opened.animations).toEqual([{ duration: 200, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', properties: ['clipPath'] }]);
			expect(opened.first.width).toBe(248);
			expect(cut(opened.first.clip)).toBe(176);
			expect(opened.first.next).toBe(16 + 248);
			expect(cut(opened.last.clip)).toBe(0);
			expect(opened.rest.width).toBe(248);
			expect(opened.rest.clip).toBe('none');
			expect(opened.rest.next).toBe(16 + 248);
		} finally {
			await page.close();
		}
	});

	// A loaded runner can give the first frame after the 200 ms of the clip have passed: the stall is that runner
	it.each([0, 300])('folds from the 248 it shows when it mounted before its styles arrived, as it does in Safari, with the first frame %i ms late', async (stall) => {
		const page = await openFixture('SideNavFixture', { ...options, props: { collapsed: '0' } });
		try {
			// A stylesheet of the head is held back. WebKit runs the module meanwhile and mounts the navigation with no style
			// applied; Chromium waits for the sheet to run it, so there the wait for the navigation runs out and it is let go.
			let release = () => {};
			const held = new Promise<void>((resolve) => (release = resolve));
			await page.raw.route(/fonts\.googleapis\.com\/css2/, async (route) => {
				await held;
				await route.fulfill({ contentType: 'text/css', body: '' });
			});
			await page.raw.reload({ waitUntil: 'commit' });
			await page.raw.waitForSelector('.t-sidenav', { state: 'attached', timeout: 2000 }).catch(() => {});
			release();
			await page.raw.waitForSelector('html[data-ready="1"]');
			await page.raw.waitForLoadState('load');
			const folded = await run(page, stall);
			expect(folded.first.width).toBe(248);
			expect(cut(folded.first.clip)).toBe(0);
			expect(cut(folded.last.clip)).toBe(176);
			expect(folded.rest.width).toBe(72);
		} finally {
			await page.close();
		}
	});

	it('changes at once, with no animation, when the person asks for less motion', async () => {
		const page = await openFixture('SideNavFixture', { ...options, reducedMotion: true, props: { collapsed: '0' } });
		try {
			const folded = await run(page);
			expect(folded.animations).toEqual([]);
			// Less motion shortens the transitions that exist; it gives none to the width.
			expect((await page.style('.t-sidenav', ['transitionDuration'])).transitionDuration).toBe('0s');
			expect(folded.first.width).toBe(72);
			expect(folded.first.next).toBe(16 + 72);
		} finally {
			await page.close();
		}
	});

	it('goes back from the width it shows when it is toggled before the clip ends', async () => {
		for (const collapsed of ['0', '1']) {
			const page = await openFixture('SideNavFixture', { ...options, props: { collapsed } });
			try {
				const frame = `new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))`;
				// The clip is held at `at` the moment the navigation creates it, so no frame of a slow machine can run it to its end first.
				const pauseAt = (at: number) => `(async () => {
					const animate = Element.prototype.animate;
					Element.prototype.animate = function (...args) {
						const animation = animate.apply(this, args);
						animation.pause();
						animation.currentTime = ${at};
						return animation;
					};
					document.querySelector('.t-sidenav-id > button').click();
					await ${frame};
					Element.prototype.animate = animate;
					const nav = document.querySelector('.t-sidenav');
					const clip = getComputedStyle(nav).clipPath;
					const right = clip.startsWith('inset(') ? parseFloat(clip.match(/inset\\(([^)]*?)(?: round|\\))/)[1].trim().split(/\\s+/)[1] ?? clip.match(/inset\\(([^ )]*)/)[1]) : 0;
					return nav.getBoundingClientRect().width - right;
				})()`;
				const shown = (await page.raw.evaluate(pauseAt(100))) as number;
				expect(shown).toBeGreaterThan(72);
				expect(shown).toBeLessThan(248);
				const again = (await page.raw.evaluate(pauseAt(0))) as number;
				expect(Math.abs(again - shown)).toBeLessThan(1);
			} finally {
				await page.close();
			}
		}
	});
});
