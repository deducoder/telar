import { afterAll, describe, expect, it } from 'vitest';
import type { Page } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

type Fixture = Awaited<ReturnType<typeof openFixture>>;

// Every page records the transitions its indicator starts, from the first frame it draws
const record = (page: Page) =>
	page.addInitScript(() => {
		const runs: string[] = [];
		(window as unknown as { __runs: string[] }).__runs = runs;
		addEventListener('transitionrun', (event) => (event.target as Element).classList?.contains('t-seg-ind') && runs.push(event.propertyName), true);
	});
// A page over a slow network, as through a tunnel: every module of the fixture arrives late
const slow = async (page: Page) => {
	await record(page);
	await page.route(/\.svelte(\?|$)/, async (route) => {
		await new Promise((done) => setTimeout(done, 700));
		await route.continue();
	});
	// From the first frame the indicator is drawn, where its leading edge is on each frame, as a share of the selector
	await page.addInitScript(() => {
		const edges: number[] = [];
		(window as unknown as { __edges: number[] }).__edges = edges;
		const frame = () => {
			const ind = document.querySelector('.t-seg-ind');
			if (ind) edges.push(parseFloat(getComputedStyle(ind).getPropertyValue('--t-l')));
			if (edges.length < 120) requestAnimationFrame(frame);
		};
		requestAnimationFrame(frame);
	});
};
const edges = (page: Fixture) => page.raw.evaluate(() => (window as unknown as { __edges: number[] }).__edges);
const runs = (page: Fixture) => page.raw.evaluate(() => (window as unknown as { __runs: string[] }).__runs);
const settled = (page: Fixture) =>
	page.raw.waitForFunction(() => {
		const ind = document.querySelector('.t-seg-ind');
		return document.readyState === 'complete' && (!ind || ind.getAnimations().length === 0);
	});
const shown = (page: Fixture) => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-seg')!).getPropertyValue('--shown').trim());
const go = async (page: Fixture, selector: string) => {
	await Promise.all([page.raw.waitForURL(/current=/), page.raw.click(selector)]);
	await page.raw.waitForSelector('html[data-ready="1"]');
};

describe('a link selector between pages', () => {
	it('slides its indicator from the link of the page before to the new one, although each page makes its own selector', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '0' }, prepare: slow, touch: true });
		try {
			await settled(page);
			await go(page, '.t-seg > a:nth-child(4)');
			await page.raw.waitForFunction(() => (window as unknown as { __edges: number[] }).__edges.length >= 60);
			const seen = await edges(page);
			// Drawn first on the link it left (the first of three), then it travels to the third without going back until it gets
			// there; the spring may carry it a little past and back, as in any slide of the indicator
			const arrived = seen.findIndex((edge) => edge >= 200 / 3 - 0.5);
			expect(seen[0]).toBeCloseTo(0, 0);
			expect(seen.at(-1)).toBeCloseTo(200 / 3, 0);
			expect(seen.slice(0, arrived).filter((edge) => edge > 1).length).toBeGreaterThan(2);
			expect(seen.slice(0, arrived + 1).every((edge, i, all) => i === 0 || edge >= all[i - 1] - 0.01)).toBe(true);
			expect(await shown(page)).toBe('2');
			expect(await page.raw.evaluate(() => document.querySelector('.t-seg')!.getAttribute('data-dir'))).toBe('r');
		} finally {
			await page.close();
		}
	});

	it('keeps the marked link in view from the first frame while the indicator slides to it', async () => {
		const page = await openFixture('LinkSelectorFixture', { width: 320, height: 640, touch: true, props: { pages: '1', words: 'long', current: '0' }, prepare: slow });
		try {
			await settled(page);
			await page.raw.addInitScript(() => {
				// On each frame from the first one with the indicator: whether the marked link is whole inside the selector
				const lefts: boolean[] = [];
				(window as unknown as { __lefts: boolean[] }).__lefts = lefts;
				const frame = () => {
					const nav = document.querySelector('.t-seg-scroll');
					const marked = document.querySelector('.t-seg > a[aria-current="page"]');
					if (nav && marked && document.querySelector('.t-seg-ind')) {
						const box = nav.getBoundingClientRect();
						const at = marked.getBoundingClientRect();
						lefts.push(at.left >= box.left - 1 && at.right <= box.right + 1);
					}
					if (lefts.length < 40) requestAnimationFrame(frame);
				};
				requestAnimationFrame(frame);
			});
			await go(page, '.t-seg > a:nth-child(5)');
			await page.raw.waitForFunction(() => (window as unknown as { __lefts: boolean[] }).__lefts.length >= 40);
			const inView = await page.raw.evaluate(() => (window as unknown as { __lefts: boolean[] }).__lefts);
			expect(inView.filter((whole) => !whole)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('shows the indicator already in its place on a page opened directly', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '2' }, prepare: record });
		try {
			await settled(page);
			expect(await shown(page)).toBe('2');
			expect(await runs(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('shows the indicator already in its place when it comes from a page with no selector', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '0' }, prepare: record });
		try {
			await settled(page);
			await Promise.all([page.raw.waitForURL(/bare=1/), page.raw.evaluate(() => (location.href = `?fixture=LinkSelectorFixture&bare=1&pages=1`))]);
			await page.raw.waitForSelector('#to-page');
			await go(page, '#to-page');
			await settled(page);
			expect(await shown(page)).toBe('1');
			expect(await runs(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('leaves no indicator over a page with no selector, even with the transitions between pages of the browser', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '1', vt: '1' } });
		try {
			await settled(page);
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-seg-ind')!).viewTransitionName || 'none')).toBe('none');
			await Promise.all([page.raw.waitForURL(/bare=1/), page.raw.evaluate(() => (location.href = `?fixture=LinkSelectorFixture&bare=1&vt=1`))]);
			await page.raw.waitForSelector('#to-page');
			await page.raw.waitForFunction(() => document.getAnimations().length === 0);
			expect(await page.raw.evaluate(() => document.querySelectorAll('.t-seg-ind, .t-seg').length)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('a link selector that replaces the step of the history', () => {
	const steps = (page: Fixture) => page.raw.evaluate(() => history.length);

	it('opens another page without adding a step, so going back leaves the pages of the selector', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', bare: '1', replace: '1' } });
		try {
			await go(page, '#to-page');
			const before = await steps(page);
			await go(page, '.t-seg a:nth-of-type(3)');
			expect(new URL(page.raw.url()).searchParams.get('current')).toBe('2');
			await go(page, '.t-seg a:nth-of-type(1)');
			expect(await steps(page)).toBe(before);
			await page.raw.goBack();
			await page.raw.waitForSelector('#to-page');
			expect(await page.raw.locator('.t-seg').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('leaves the click to a router that takes it, which changes the page without loading it again', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '0', spa: '1', replace: '1' } });
		try {
			await page.raw.evaluate(() => ((window as unknown as { __kept: boolean }).__kept = true));
			const before = await steps(page);
			await page.raw.click('.t-seg a:nth-of-type(2)');
			await page.raw.waitForFunction(() => new URLSearchParams(location.search).get('current') === '1');
			expect(await page.raw.evaluate(() => (window as unknown as { __kept?: boolean }).__kept)).toBe(true);
			expect(await steps(page)).toBe(before);
		} finally {
			await page.close();
		}
	});

	it('lets the browser open the link somewhere else when the click comes with a modifier', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { current: '0', replace: '1' } });
		try {
			const taken = await page.raw.evaluate(() => {
				const link = document.querySelectorAll<HTMLAnchorElement>('.t-seg a')[1];
				let prevented = false;
				// The page stops the click last, after everyone else, so it opens nothing during the test
				addEventListener('click', (event) => ((prevented = event.defaultPrevented), event.preventDefault()), { once: true });
				link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }));
				return prevented;
			});
			expect(taken).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('replaces the step of a link to a place of the same page too', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { current: '0', replace: '1' } });
		try {
			const before = await steps(page);
			await page.raw.click('.t-seg a:nth-of-type(2)');
			await page.raw.waitForFunction(() => location.hash === '#page-1');
			expect(await steps(page)).toBe(before);
		} finally {
			await page.close();
		}
	});
});

describe('a link selector that does not ask to replace the step', () => {
	it('adds a step to the history with each page that is chosen', async () => {
		const page = await openFixture('LinkSelectorFixture', { props: { pages: '1', current: '0' } });
		try {
			const before = await page.raw.evaluate(() => history.length);
			await go(page, '.t-seg a:nth-of-type(2)');
			expect(await page.raw.evaluate(() => history.length)).toBe(before + 1);
			expect(await page.raw.locator('.t-seg a[data-sveltekit-replacestate]').count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});
