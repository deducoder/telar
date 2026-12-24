import { afterAll, describe, expect, it } from 'vitest';
import { behaviorThemes, closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

interface Seen {
	text: string;
	left: number;
	right: number;
	opacity: number;
	leaves: boolean;
}

/** Runs in the page: opens `levels` and holds every movement at its start. */
const change = (page: FixturePage, levels: number, names?: string) =>
	page.raw.evaluate(
		async ([levels, names]) => {
			(window as unknown as { __go: (next: number, other?: string) => void }).__go(levels as number, names as string | undefined);
			await Promise.resolve();
			await new Promise<void>((done) => queueMicrotask(done));
			for (const one of document.getAnimations()) one.pause();
		},
		[levels, names] as const
	);

/** What is in the route `time` ms after the change: each name and each slash, those that leave too. */
const at = (page: FixturePage, time: number): Promise<Seen[]> =>
	page.raw.evaluate((time) => {
		for (const one of document.getAnimations()) one.currentTime = time;
		const seen = (node: Element) => {
			let opacity = 1;
			for (let one: Element | null = node; one && one.tagName !== 'NAV'; one = one.parentElement) opacity *= Number(getComputedStyle(one).opacity);
			const { left, right } = node.getBoundingClientRect();
			return { text: node.textContent!, left, right, opacity, leaves: !!node.closest('.t-crumbs-gone') };
		};
		return [...document.querySelectorAll('.t-crumbs li a, .t-crumbs li .t-crumbs-sep, .t-crumbs [aria-current], .t-crumbs-gone')].map(seen);
	}, time);

/** The pairs of what is seen that are one over the other. */
const crossed = (all: Seen[]) => {
	const visible = all.filter((one) => one.opacity > 0.001);
	return visible.flatMap((a, i) => visible.slice(i + 1).filter((b) => a.left < b.right - 0.5 && b.left < a.right - 0.5).map((b) => `${a.text} over ${b.text}`));
};
const find = (all: Seen[], text: string, leaves = false) => all.find((one) => one.text === text && one.leaves === leaves);

/** Every movement of a change: what slides and what fades, and in how much time. */
const moves = (page: FixturePage) =>
	page.raw.evaluate(() =>
		document.getAnimations().map((one) => {
			const effect = one.effect as KeyframeEffect;
			const { duration, delay, easing } = effect.getTiming();
			const frames = effect.getKeyframes();
			return { of: 'transform' in frames[0] ? 'slide' : 'fade', gone: (effect.target as Element).classList.contains('t-crumbs-gone'), duration, delay, easing: easing!.replace(/\s/g, ''), from: String(frames[0].transform ?? '') };
		})
	);

for (const theme of behaviorThemes) {
	describe(`the levels of Breadcrumbs change (${theme})`, () => {
		const open = (props: Record<string, string> = {}, extra: Record<string, unknown> = {}) => openFixture('BreadcrumbsFixture', { theme, width: 1280, height: 400, props, ...extra });

		// Seven levels: at 5 it shows Proyectos to Contratos, at 6 it shows 2026 to Mural del centro, at 4 from Inicio to Jalisco
		it.each([
			['down', 6, ['Proyectos', '/'], 'Mural del centro', 'Contratos', 1],
			['up', 4, ['/', 'Contratos'], 'Inicio', 'Jalisco', -1]
		] as const)('fades what leaves before anything slides, and nothing crosses, going %s', async (_, levels, leaving, arriving, staying, way) => {
			const page = await open();
			try {
				const start = await at(page, 0);
				const from = find(start, staying)!.left;
				await change(page, levels);
				for (const time of [0, 75, 149]) {
					const now = await at(page, time);
					expect(now.filter((one) => one.leaves).map((one) => one.text), `${time}`).toEqual(leaving);
					expect(find(now, staying)!.left, `${time}`).toBeCloseTo(from, 0);
					expect(find(now, arriving)!.opacity, `${time}`).toBe(0);
					expect(crossed(now), `${time}`).toEqual([]);
				}
				for (const one of leaving) expect(find(await at(page, 0), one, true)!.opacity, one).toBe(1);
				for (const time of [150, 180, 229]) {
					const now = await at(page, time);
					expect(now.filter((one) => one.leaves && one.opacity > 0), `${time}`).toEqual([]);
					expect(find(now, arriving)!.opacity, `${time}`).toBe(0);
					expect(crossed(now), `${time}`).toEqual([]);
				}
				const middle = await at(page, 260);
				expect(find(middle, arriving)!.opacity).toBeGreaterThan(0);
				expect((from - find(middle, staying)!.left) * way).toBeGreaterThan(0);
				expect(crossed(middle)).toEqual([]);
				await page.raw.evaluate(() => document.getAnimations().forEach((one) => one.finish()));
				await page.raw.waitForFunction(() => !document.querySelector('.t-crumbs-gone'));
				const end = await at(page, 0);
				expect(end.every((one) => one.opacity === 1)).toBe(true);
				expect(end[0].left).toBeCloseTo((await page.rect('#room')).left, 0);
			} finally {
				await page.close();
			}
		});

		it('moves in the times of the tokens, everything by the same way, and follows them when they change', async () => {
			for (const [fast, base, stagger, ease] of [[150, 200, 80, 'cubic-bezier(0.32,0.72,0,1)'], [90, 310, 40, 'cubic-bezier(0.1,0.2,0.3,0.4)']] as const) {
				const page = await open();
				try {
					if (fast !== 150)
						await page.raw.evaluate(([fast, base, stagger, ease]) => {
							const style = document.querySelector<HTMLElement>('.telar')!.style;
							for (const [name, value] of [['fast', `${fast}ms`], ['base', `${base}ms`], ['stagger', `${stagger}ms`]]) style.setProperty(`--motion-${name}`, value);
							style.setProperty('--ease-out', String(ease));
						}, [fast, base, stagger, ease]);
					await change(page, 6);
					const all = await moves(page);
					const slides = all.filter((one) => one.of === 'slide');
					expect(slides).toHaveLength(4);
					expect(new Set(slides.map((one) => `${one.duration} ${one.delay} ${one.easing} ${one.from}`)).size).toBe(1);
					expect([slides[0].duration, slides[0].delay, slides[0].easing]).toEqual([base, fast, ease]);
					expect(all.filter((one) => one.gone).map((one) => [one.duration, one.delay])).toEqual([[fast, 0], [fast, 0]]);
					// The new level and the slash of the one before it
					expect(all.filter((one) => one.of === 'fade' && !one.gone).map((one) => [one.duration, one.delay, one.easing])).toEqual([[base, fast + stagger, ease], [base, fast + stagger, ease]]);
				} finally {
					await page.close();
				}
			}
		});

		it('goes on from where it is seen when another level arrives midway', async () => {
			const page = await open();
			try {
				await change(page, 6);
				const before = await at(page, 260);
				// What left is gone by then
				await page.raw.evaluate(() => document.getAnimations().forEach((one) => (one.effect as KeyframeEffect).target!.classList.contains('t-crumbs-gone') && one.finish()));
				await page.raw.waitForFunction(() => !document.querySelector('.t-crumbs-gone'));
				await change(page, 7);
				const after = await at(page, 0);
				for (const name of ['Jalisco', 'Contratos', 'Mural del centro']) {
					expect(find(after, name)!.left, name).toBeCloseTo(find(before, name)!.left, 0);
					expect(find(after, name)!.opacity, name).toBeCloseTo(find(before, name)!.opacity, 1);
				}
				expect(crossed(after)).toEqual([]);
			} finally {
				await page.close();
			}
		});

		it('waits for what was leaving when the person comes back before it is gone', async () => {
			const page = await open();
			try {
				await change(page, 6);
				await at(page, 75);
				await change(page, 5);
				for (const time of [0, 75, 149, 150, 260, 1000]) expect(crossed(await at(page, time)), `${time}`).toEqual([]);
				const end = await at(page, 1000);
				expect(end.filter((one) => !one.leaves && one.text !== '/').map((one) => one.text)).toEqual(['Proyectos', '2026', 'Jalisco', 'Contratos']);
			} finally {
				await page.close();
			}
		});

		it('fades all of it and then brings all the new one when no level is the same, with nothing sliding', async () => {
			const page = await open();
			try {
				await change(page, 2, 'Ayuda|Pagos');
				const early = await at(page, 75);
				expect(early.filter((one) => one.leaves).map((one) => one.text)).toEqual(['Proyectos', '/', '2026', '/', 'Jalisco', '/', 'Contratos']);
				expect(crossed(early)).toEqual([]);
				const late = await at(page, 260);
				expect(late.filter((one) => one.leaves && one.opacity > 0)).toEqual([]);
				expect(find(late, 'Ayuda')!.left).toBeCloseTo((await page.rect('#room')).left, 0);
			} finally {
				await page.close();
			}
		});

		it('forgets the route it had once it is left with no levels, and the next one comes in place with no movement', async () => {
			for (const midway of [false, true]) {
				const page = await open();
				try {
					// Emptied from rest, or while a level is still leaving
					if (midway) await change(page, 6);
					await change(page, 0);
					expect(await page.raw.locator('.t-crumbs').count()).toBe(0);
					await change(page, 3, 'Ayuda|Pagos|Recibos');
					expect(await page.raw.evaluate(() => document.getAnimations().length)).toBe(0);
					const now = await at(page, 0);
					expect(now.map((one) => [one.text, one.opacity, one.leaves])).toEqual([['Ayuda', 1, false], ['/', 1, false], ['Pagos', 1, false], ['/', 1, false], ['Recibos', 1, false]]);
					expect(crossed(now)).toEqual([]);
				} finally {
					await page.close();
				}
			}
		});

		it('changes the levels without sliding when the person asks for less motion', async () => {
			const page = await open({}, { reducedMotion: true });
			try {
				const from = find(await at(page, 0), 'Contratos')!.left;
				await change(page, 6);
				// The two fades stay, one after the other: only the way is gone
				const all = await moves(page);
				expect(all.filter((one) => one.of === 'slide').every((one) => one.duration === 0)).toBe(true);
				expect(all.filter((one) => one.gone).map((one) => [one.duration, one.delay])).toEqual([[120, 0], [120, 0]]);
				expect(all.filter((one) => one.of === 'fade' && !one.gone).map((one) => [one.duration, one.delay])).toEqual([[120, 200], [120, 200]]);
				// What leaves takes less time for them: 120
				const [going, early, late, coming, end] = [await at(page, 60), await at(page, 119), await at(page, 121), await at(page, 230), await at(page, 1000)];
				for (const one of [find(going, 'Proyectos', true)!, find(coming, 'Mural del centro')!]) {
					expect(one.opacity, one.text).toBeGreaterThan(0);
					expect(one.opacity, one.text).toBeLessThan(1);
				}
				expect(find(early, 'Contratos')!.left).toBeCloseTo(from, 0);
				expect(crossed(early)).toEqual([]);
				// In its place at once, not on its way to it
				expect(find(late, 'Contratos')!.left).toBeCloseTo(find(end, 'Contratos')!.left, 0);
				expect(find(late, 'Contratos')!.left).toBeLessThan(from - 20);
			} finally {
				await page.close();
			}
		});

		it('leaves no link of what left, and nothing moves as it opens, with the same route or where it is not shown', async () => {
			const page = await open();
			try {
				expect(await page.raw.evaluate(() => document.getAnimations().length)).toBe(0);
				await change(page, 5);
				expect(await page.raw.evaluate(() => document.getAnimations().length)).toBe(0);
				await change(page, 6);
				expect(await page.raw.$$eval('.t-crumbs-gone', (all) => all.map((one) => [one.querySelectorAll('a').length, one.getAttribute('aria-hidden'), (one as HTMLElement).inert]))).toEqual([[0, 'true', true], [0, 'true', true]]);
			} finally {
				await page.close();
			}
			const phone = await open({}, { width: 390 });
			try {
				await change(phone, 6);
				expect(await phone.raw.evaluate(() => [document.getAnimations().length, document.querySelectorAll('.t-crumbs-gone').length])).toEqual([0, 0]);
			} finally {
				await phone.close();
			}
		});

		it('goes in one line at any number of levels, with a name too long for its place too', async () => {
			for (const [at, names, room] of [['1', undefined, '900'], ['4', undefined, '900'], ['7', undefined, '900'], ['4', 'Inicio|Proyectos|Contratos|Restauración del mural de la fachada norte del mercado', '360']] as const) {
				const page = await open({ at, room, ...(names && { names }) });
				try {
					const tops = await page.raw.$$eval('.t-crumbs li', (all) => all.map((one) => one.getBoundingClientRect().top));
					expect(tops).toHaveLength(Math.min(Number(at), 4));
					expect(new Set(tops).size, `${at}`).toBe(1);
					expect((await page.rect('.t-crumbs')).height, `${at}`).toBe(44);
				} finally {
					await page.close();
				}
			}
		});

		it('gives the focus to the first level after going up, and to the page when no level is left', async () => {
			const page = await open();
			const focused = () => page.raw.evaluate(() => (document.activeElement === document.body ? 'nothing' : document.activeElement!.textContent));
			try {
				await page.raw.locator('.t-crumbs a', { hasText: 'Jalisco' }).focus();
				await page.raw.keyboard.press('Enter');
				await expect.poll(focused).toBe('Inicio');
				expect(await page.raw.evaluate(() => scrollY)).toBe(0);
				await page.raw.keyboard.press('Enter');
				await page.raw.waitForFunction(() => document.querySelectorAll('.t-crumbs li').length === 1);
				await expect.poll(focused).toBe('Inicio');
				expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-current'))).toBe('page');
			} finally {
				await page.close();
			}
		});

		it('leaves the focus alone when it was not in the route, when its level stays or when the product took it', async () => {
			const page = await open();
			const focused = () => page.raw.evaluate(() => (document.activeElement === document.body ? 'nothing' : document.activeElement!.textContent));
			try {
				await change(page, 4);
				expect(await focused()).toBe('nothing');
				await change(page, 5);
				await page.raw.locator('.t-crumbs a', { hasText: 'Jalisco' }).focus();
				await change(page, 6);
				expect(await focused()).toBe('Jalisco');
				// The router of the product gives it to the title of the page
				await page.raw.evaluate(() => {
					const title = document.createElement('h1');
					title.textContent = 'Title';
					title.tabIndex = -1;
					document.querySelector('.telar')!.append(title);
				});
				await page.raw.evaluate(() => {
					document.querySelector('h1')!.focus();
					(window as unknown as { __go: (next: number) => void }).__go(4);
				});
				expect(await focused()).toBe('Title');
			} finally {
				await page.close();
			}
		});
	});
}
