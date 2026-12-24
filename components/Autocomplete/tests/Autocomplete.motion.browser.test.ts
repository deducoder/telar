import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = '#city';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations({ subtree: true }).length === 0);

/**
 * What moves a menu as it arrives or leaves: each property, how long it takes, its curve and from where to where. And whether it is whole
 * on its way: what it measures in each frame, and anything that would cut it or change its size.
 */
const moves = (page: FixturePage) =>
	page.raw.evaluate(async () => {
		const wrap = document.querySelector('.t-menu-wrap')!;
		const panel = wrap.querySelector<HTMLElement>('.t-menu')!;
		for (let tries = 0; tries < 20 && !wrap.getAnimations().length; tries++) await new Promise(requestAnimationFrame);
		const all = wrap.getAnimations({ subtree: true });
		const how = Object.fromEntries(
			all
				.filter((one) => ['opacity', 'translate', 'scale', 'clipPath', 'height'].includes((one as CSSTransition).transitionProperty))
				.map((one) => {
					const { duration, easing } = one.effect!.getTiming();
					const name = (one as CSSTransition).transitionProperty;
					return [name, [duration, easing, ...(one.effect as KeyframeEffect).getKeyframes().map((frame) => frame[name])]];
				})
		);
		const sizes = new Set<string>();
		const cuts = new Set<string>();
		while (all.some((one) => one.playState === 'running') && wrap.isConnected) {
			sizes.add(`${panel.getBoundingClientRect().width} ${Math.round(panel.getBoundingClientRect().height * 100) / 100}`);
			for (const one of [wrap, panel, ...panel.querySelectorAll('*')]) {
				const { clipPath, scale } = getComputedStyle(one);
				if (clipPath !== 'none' || scale !== 'none') cuts.add(`${one.className}: ${clipPath} ${scale}`);
			}
			await new Promise(requestAnimationFrame);
		}
		return { how, sizes: [...sizes], cuts: [...cuts] };
	});

describe('the list of an Autocomplete arrives and leaves as a menu', () => {
	/** How the Menu of Telar does it, on the same side of what opens it. */
	async function menu(place: string) {
		const page = await openFixture('MenuFixture', { width: 390, height: 760, touch: true, props: { place } });
		try {
			await page.raw.tap('button[aria-haspopup="menu"]');
			const { how: arrives } = await moves(page);
			await shown(page);
			const [button, panel] = [await page.rect('button[aria-haspopup="menu"]'), await page.rect('.t-menu')];
			await page.raw.keyboard.press('Escape');
			return { arrives, leaves: (await moves(page)).how, gap: Math.round(Math.max(panel.top - button.bottom, button.top - panel.bottom)) };
		} finally {
			await page.close();
		}
	}

	it.each([
		['under', '0', 'top'],
		['over', '560', 'bottom']
	])('%s its field: from as far, in the same time and with the same curve, whole all the way, and leaves faster', async (_, top, place) => {
		const wanted = await menu(place);
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true, props: { top } });
		try {
			await page.raw.tap(field);
			const arrives = await moves(page);
			await shown(page);
			const [box, panel] = [await page.rect(field), await page.rect('.t-menu')];
			const size = [`${panel.width} ${Math.round(panel.height * 100) / 100}`];
			await page.raw.keyboard.press('Escape');
			const leaves = await moves(page);
			expect(Object.keys(arrives.how).sort()).toEqual(['opacity', 'translate']);
			expect({ arrives: arrives.how, leaves: leaves.how, gap: Math.round(Math.max(panel.top - box.bottom, box.top - panel.bottom)) }).toEqual(wanted);
			expect(Number(leaves.how.translate[0])).toBeLessThan(Number(arrives.how.translate[0]));
			for (const { sizes, cuts } of [arrives, leaves]) expect({ sizes, cuts }).toEqual({ sizes: size, cuts: [] });
		} finally {
			await page.close();
		}
	});

	it('without a distance for who asked for less motion', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 760, touch: true, reducedMotion: true });
		try {
			await page.raw.tap(field);
			expect(Object.keys((await moves(page)).how)).toEqual(['opacity']);
		} finally {
			await page.close();
		}
	});
});
