import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Fits between the way back and one button at 390, and not between it and two. */
const TITLE = 'Elementos por entregar hoy';
/** One round button, and the pill of two and of three. */
const [ONE, TWO, THREE] = [44, 96, 148];

interface Call {
	what: string;
	duration: number;
	delay: number;
	easing: string;
	/** Before the animation is drawn, the element already has the look it starts from. */
	held: boolean;
}
interface Drawn {
	/** The surface, from the right end of the buttons to its left edge. */
	width: number;
	fill: string;
	outline: string;
	icons: { name: string; leaving: boolean; x: number; opacity: number; scale: number; out: number }[];
}

/** A bar whose movement stands still, so the test and not the machine moves its clock. */
async function open(acts: string, options: OpenOptions = {}) {
	const page = await openFixture('AppBarFixture', { width: 390, height: 844, touch: true, ...options, props: { sticky: 'yes', back: 'yes', lines: '40', title: TITLE, acts } });
	await page.raw.evaluate(() => {
		const win = window as unknown as { calls: Call[]; still: boolean };
		win.calls = [];
		win.still = true;
		const own = Element.prototype.animate;
		Element.prototype.animate = function (this: HTMLElement, frames, options) {
			const { duration, delay = 0, easing = '' } = options as KeyframeAnimationOptions;
			const inline = Object.entries((frames as Keyframe[])[0]).filter(([key]) => !/offset|easing/.test(key));
			const one = own.call(this, frames, options);
			if (!this.closest('.t-appbar-acts')) return one;
			win.calls.push({
				what: this.matches('.t-ico') ? 'icon' : this.matches('.t-appbar-turn') ? 'surface' : this.matches('.t-appbar-turn *') ? 'fill' : 'button',
				duration: Number(duration),
				delay,
				easing,
				held: inline.every(([key]) => this.style.getPropertyValue(key === 'clipPath' ? 'clip-path' : key) !== '')
			});
			if (win.still) one.pause();
			return one;
		};
	});
	return page;
}
const scroll = async (page: FixturePage, top: number) => {
	await page.raw.evaluate((top) => document.scrollingElement!.scrollTo(0, top), top);
	await page.settled();
};
/** The bar as the head of a tab screen, which takes the measure of its line from the size of a button, and as narrow as a phone in any window. */
const inTabScreen = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const body = document.querySelector('.t-appbar')!.parentElement!;
		body.style.width = '390px';
		body.classList.add('t-screen-body');
		body.parentElement!.classList.add('t-screen');
	});
const turning = (page: FixturePage) => page.raw.evaluate(() => document.querySelectorAll('.t-appbar-turn').length);
/** Starts the change by moving the page, and waits until it is drawn. */
async function turn(page: FixturePage, top: number, names: string[]) {
	await scroll(page, top);
	await expect.poll(() => seen(page)).toEqual(names);
	await expect.poll(() => turning(page)).toBe(1);
}
const seen = (page: FixturePage) => page.raw.evaluate(() => [...document.querySelectorAll('.t-appbar-acts .t-iconbtn')].filter((one) => one.checkVisibility()).map((one) => one.getAttribute('aria-label')));
const calls = (page: FixturePage) => page.evaluate<Call[]>('window.calls');
/** The buttons at the top of the page, by how many actions there are. */
const TOP: Record<string, string[]> = { 2: ['Crear elemento', 'Buscar'], 3: ['Crear elemento', 'Buscar', 'Compartir'], 5: ['Crear elemento', 'Buscar', 'Más opciones'] };
const WIDE: Record<string, number> = { 2: TWO, 3: THREE, 5: THREE };
/** Every movement of the buttons at the same moment. */
const at = (page: FixturePage, ms: number) =>
	page.raw.evaluate((ms) => {
		for (const one of document.getAnimations()) if (!(one instanceof CSSTransition) && (one.effect as KeyframeEffect).target!.closest('.t-appbar-acts')) one.currentTime = ms;
	}, ms);
/** Lets it go on by itself until it ends. */
const end = async (page: FixturePage) => {
	await page.raw.evaluate(() => {
		(window as unknown as { still: boolean }).still = false;
		for (const one of document.getAnimations()) if (one.playState === 'paused') one.play();
	});
	await expect.poll(() => turning(page)).toBe(0);
	await page.settled();
};
const drawn = (page: FixturePage): Promise<Drawn> =>
	page.raw.evaluate(() => {
		const acts = document.querySelector<HTMLElement>('.t-appbar-acts')!;
		const right = acts.getBoundingClientRect().right;
		/** Where the left edge of an element is once it is cut. */
		const cut = (one: Element) => {
			const css = getComputedStyle(one).clipPath;
			const found = /^inset\(([^)]*?)(?: round .*)?\)$/.exec(css);
			if (!found) return one.getBoundingClientRect().left;
			const sides = found[1].split(' ').map(parseFloat);
			return one.getBoundingClientRect().left + (sides[3] ?? sides[1] ?? sides[0]);
		};
		const layer = document.querySelector('.t-appbar-turn')!;
		const fill = layer.querySelector('i')!;
		const edge = cut(fill);
		const icons = [...acts.querySelectorAll<SVGElement>('.t-iconbtn>.t-ico,.t-appbar-turn>.t-ico')].filter((one) => one.checkVisibility()).map((one) => {
			const box = one.getBoundingClientRect();
			const css = getComputedStyle(one);
			let left = box.left;
			for (let up = one.parentElement!; up !== acts; up = up.parentElement!) if (getComputedStyle(up).clipPath !== 'none') left = Math.max(left, cut(up));
			return { name: one.closest('button')?.getAttribute('aria-label') ?? '', leaving: layer.contains(one), x: right - (box.left + box.right) / 2, opacity: Number(css.opacity), scale: box.width / 24, out: Number(css.opacity) ? edge - Math.min(left, box.right) : 0 };
		});
		return { width: right - edge, fill: getComputedStyle(fill).backgroundColor, outline: getComputedStyle(layer).backgroundColor, icons };
	});

describe('the buttons of a sticky AppBar that turn into one', () => {
	it.each(['2', '3'])('take the surface from its width to the new one with the spring, held at the right, and back, with %s actions', async (acts) => {
		const page = await open(acts);
		const all = WIDE[acts];
		try {
			const spring = await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-appbar')!).getPropertyValue('--spring').trim());
			for (const [top, names, from, to] of [
				[500, ['Más opciones'], all, ONE],
				[0, TOP[acts], ONE, all]
			] as const) {
				await page.raw.evaluate('window.calls = []; window.still = true');
				await turn(page, top, [...names]);
				await at(page, 0);
				expect((await drawn(page)).width).toBeCloseTo(from, 0);
				await at(page, 100);
				const middle = (await drawn(page)).width;
				expect(middle).toBeGreaterThan(ONE + 4);
				expect(middle).toBeLessThan(all - 4);
				// The spring goes a little further than its place
				await at(page, 200);
				const past = (await drawn(page)).width;
				expect(to === ONE ? to - past : past - to).toBeGreaterThan(1);
				await at(page, 399.9);
				expect((await drawn(page)).width).toBeCloseTo(to, 0);
				const surface = (await calls(page)).find((one) => one.what === 'surface')!;
				expect(surface.duration).toBe(400);
				expect(surface.easing).toBe(spring);
				await end(page);
				expect(await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-appbar-acts')!.offsetWidth)).toBe(to);
			}
		} finally {
			await page.close();
		}
	});

	it('is as tall as the pill, and its icons are at the middle of it, also in a tab screen on a computer, where a button is 40', async () => {
		for (const [size, tall] of [[{}, 44], [{ width: 1280, touch: false }, 40]] as const) {
			const page = await open('2', size);
			try {
				await inTabScreen(page);
				await turn(page, 500, ['Más opciones']);
				await at(page, 0);
				const found = await page.raw.evaluate(() => {
					const layer = document.querySelector('.t-appbar-turn')!;
					const [box, pill] = [layer, document.querySelector('.t-appbar-acts .t-iconbtn')!].map((one) => one.getBoundingClientRect());
					const middle = (box.top + box.bottom) / 2;
					const icons = [...layer.querySelectorAll('.t-ico')].map((one) => { const ico = one.getBoundingClientRect(); return (ico.top + ico.bottom) / 2 - middle; });
					return { pill: pill.height, box: box.height, off: middle - (pill.top + pill.bottom) / 2, icons, round: /round (\S+)px/.exec(getComputedStyle(layer).clipPath)?.[1] };
				});
				expect(found).toEqual({ pill: tall, box: tall + 2, off: 0, icons: found.icons.map(() => 0), round: String(tall / 2 + 1) });
				expect(found.icons.length).toBeGreaterThan(0);
			} finally {
				await page.close();
			}
		}
	});

	it('is drawn from its first frame as it starts, and leaves nothing behind', async () => {
		const page = await open('5');
		try {
			for (const [top, names] of [
				[500, ['Más opciones']],
				[0, ['Crear elemento', 'Buscar', 'Más opciones']]
			] as const) {
				await page.raw.evaluate('window.calls = []; window.still = true');
				await turn(page, top, [...names]);
				const all = await calls(page);
				expect(all.length).toBeGreaterThanOrEqual(3);
				expect(all.filter((one) => !one.held)).toEqual([]);
				await end(page);
				const left = await page.raw.evaluate(() => [...document.querySelectorAll('.t-appbar-acts :is(.t-headpill,.t-headpill>*,.t-iconbtn,.t-iconbtn>.t-ico)')].filter((one) => /clip|transform|opacity|transition/.test(one.getAttribute('style') ?? '') || getComputedStyle(one).clipPath !== 'none').length);
				expect(left).toBe(0);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['2', '3'])('shrinks the icons that leave and grows the one that arrives, with %s actions', async (acts) => {
		const page = await open(acts);
		try {
			await turn(page, 500, ['Más opciones']);
			await at(page, 0);
			const start = (await drawn(page)).icons;
			expect(start.filter((one) => one.leaving).map(({ x, opacity, scale }) => [Math.round(x), opacity, scale])).toEqual([126, 74, 22].slice(3 - Number(acts)).map((x) => [x, 1, 1]));
			const more = start.find((one) => !one.leaving)!;
			expect(more).toMatchObject({ name: 'Más opciones', opacity: 0 });
			expect(more.scale).toBeCloseTo(0.6);
			await at(page, 119.9);
			for (const one of (await drawn(page)).icons.filter((one) => one.leaving)) {
				expect(one.opacity).toBeLessThan(0.05);
				expect(one.scale).toBeCloseTo(0.6, 1);
			}
			await at(page, 280);
			expect((await drawn(page)).icons.find((one) => !one.leaving)).toMatchObject({ opacity: 1, scale: 1 });
			const css = await page.raw.evaluate(() => ['--ease-in', '--ease-out'].map((name) => getComputedStyle(document.querySelector('.t-appbar')!).getPropertyValue(name).trim()));
			const icons = (await calls(page)).filter((one) => one.what === 'icon');
			expect(icons.map(({ duration, delay, easing }) => [duration, delay, easing])).toEqual(expect.arrayContaining([[120, 0, css[0]], [200, 80, css[1]]]));
		} finally {
			await page.close();
		}
	});

	it('uncovers each button that comes back as the surface reaches it', async () => {
		const page = await open('3');
		try {
			await turn(page, 500, ['Más opciones']);
			await end(page);
			await page.raw.evaluate('window.still = true');
			await turn(page, 0, TOP[3]);
			for (const ms of [0, 40, 100, 160]) {
				await at(page, ms);
				const [edge, ...cuts] = await page.raw.evaluate(() => {
					const left = (one: Element) => one.getBoundingClientRect().left + (parseFloat(/^inset\(\S+ \S+ \S+ (\S+?)(?:px)?[ )]/.exec(getComputedStyle(one).clipPath)?.[1] ?? '0'));
					return [document.querySelector('.t-appbar-turn>i')!, ...[...document.querySelector('.t-headpill')!.children].slice(0, 2)].map(left);
				});
				for (const cut of cuts) expect(Math.abs(cut - edge), `${ms}`).toBeLessThan(1.5);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['2', '3'])('does not cut the title that leaves when %s actions come back', async (acts) => {
		const page = await open(acts);
		const wide = () => page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-appbar-name')!.offsetWidth);
		try {
			await turn(page, 500, ['Más opciones']);
			await end(page);
			const before = await wide();
			await page.raw.evaluate('window.still = true');
			await turn(page, 0, TOP[acts]);
			expect(await wide()).toBe(before);
		} finally {
			await page.close();
		}
	});

	it('leaves the menu, which is on both sides, where it is', async () => {
		const page = await open('5');
		const more = async () => (await drawn(page)).icons.filter((one) => one.name === 'Más opciones');
		try {
			for (const [top, names] of [
				[500, ['Más opciones']],
				[0, ['Crear elemento', 'Buscar', 'Más opciones']]
			] as const) {
				await page.raw.evaluate('window.still = true');
				await turn(page, top, [...names]);
				for (const ms of [0, 60, 200, 399.9]) {
					await at(page, ms);
					expect(await more(), `${ms}`).toMatchObject([{ x: 22, opacity: 1, scale: 1 }]);
				}
				await end(page);
			}
		} finally {
			await page.close();
		}
	});

	for (const acts of ['2', '3', '5']) {
		it(`draws nothing out of the surface with ${acts} actions`, async () => {
			const page = await open(acts);
			try {
				for (const [top, names] of [
					[500, ['Más opciones']],
					[0, TOP[acts]]
				] as const) {
					await page.raw.evaluate('window.still = true');
					await turn(page, top, [...names]);
					for (let ms = 0; ms < 400; ms += 20) {
						await at(page, ms);
						const { icons } = await drawn(page);
						// What leaves is in the surface, which cuts it
						for (const one of icons.filter((one) => !one.leaving)) expect(one.out, `${one.name} at ${ms}`).toBeLessThanOrEqual(0.5);
					}
					// The pill draws no surface of its own meanwhile
					const own = await page.raw.evaluate(() => [...document.querySelectorAll('.t-appbar-acts :is(.t-headpill,.t-iconbtn)')].filter((one) => one.checkVisibility()).map((one) => [getComputedStyle(one).backgroundColor, getComputedStyle(one).boxShadow]));
					for (const one of own) expect(one).toEqual(['rgba(0, 0, 0, 0)', 'none']);
					await end(page);
				}
			} finally {
				await page.close();
			}
		});
	}

	it('keeps the fill and the outline of the bar while the page is under it, and its veil at the top', async () => {
		const page = await open('2');
		const pill = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-appbar-acts :is(.t-headpill,.t-iconbtn)')!).backgroundColor);
		try {
			const veil = await pill();
			await turn(page, 500, ['Más opciones']);
			const over = await drawn(page);
			const line = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--line)';
				const color = getComputedStyle(probe).color;
				probe.remove();
				return color;
			});
			expect(over.outline).toBe(line);
			await end(page);
			// It is there at once: it does not come from nothing when the layer goes
			expect(over.fill).toBe(await pill());
			await page.raw.evaluate('window.still = true');
			await turn(page, 0, ['Crear elemento', 'Buscar']);
			const rest = await drawn(page);
			expect(rest.fill).toBe(veil);
			expect(rest.outline).toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('gives the surface back to the pill with no fade', async () => {
		const page = await open('2');
		try {
			await page.raw.evaluate(() => {
				const faded = ((window as unknown as { faded: string[] }).faded = []) as string[];
				addEventListener('transitionrun', (event) => {
					const one = event.target as Element;
					if (one.matches('.t-appbar-acts>div>.t-iconbtn')) faded.push(event.propertyName);
				}, true);
			});
			await turn(page, 500, ['Más opciones']);
			await end(page);
			expect(await page.evaluate('window.faded')).toEqual([]);
		} finally {
			await page.close();
		}
	});

	for (const acts of ['2', '3', '5']) {
		it(`starts from what is seen when it turns back halfway with ${acts} actions`, async () => {
			const page = await open(acts);
			try {
				await turn(page, 500, ['Más opciones']);
				await at(page, 100);
				const before = await drawn(page);
				await scroll(page, 0);
				await expect.poll(() => seen(page)).toEqual(TOP[acts]);
				await expect.poll(() => turning(page)).toBe(1);
				await at(page, 0);
				const after = await drawn(page);
				expect(after.width).toBeCloseTo(before.width, 0);
				const look = ({ icons }: Drawn) => icons.filter((one) => one.opacity > 0).map(({ x, opacity, scale }) => [x, opacity * 100, scale * 100].map(Math.round)).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
				expect(look(after)).toEqual(look(before));
				await end(page);
				expect(await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-appbar-acts')!.offsetWidth)).toBe(WIDE[acts]);
			} finally {
				await page.close();
			}
		});
	}

	for (const back of [false, true]) {
		it(`shows whole a menu that opens while ${back ? 'the first action comes back' : 'the actions gather'}, and does not change it`, async () => {
			const page = await open('5');
			try {
				await turn(page, 500, ['Más opciones']);
				if (back) {
					await end(page);
					await page.raw.evaluate('window.still = true');
					await turn(page, 0, ['Crear elemento', 'Buscar', 'Más opciones']);
				}
				await at(page, 60);
				// At its place: a locator would first bring its bar into view, which scrolls the page
				const box = await page.rect('.t-appbar-acts [aria-haspopup]');
				await page.raw.mouse.click((box.left + box.right) / 2, (box.top + box.bottom) / 2);
				await page.settled();
				const whole = await page.raw.evaluate(() => {
					const panel = document.querySelector('.t-appbar-acts .t-menu')!;
					const { left, right, top, bottom } = panel.getBoundingClientRect();
					let cut = false;
					for (let up: Element | null = panel; up; up = up.parentElement) cut ||= getComputedStyle(up).clipPath !== 'none';
					const corners = [[left + 20, top + 6], [right - 20, top + 6], [left + 20, bottom - 6], [right - 20, bottom - 6]];
					return !cut && corners.every(([x, y]) => panel.contains(document.elementFromPoint(x, y)));
				});
				expect(whole).toBe(true);
				await end(page);
				expect(await page.raw.getByRole('menuitem').count()).toBe(back ? 3 : 5);
			} finally {
				await page.close();
			}
		});
	}

	it.each(['2', '3', '5'])('changes at once with less motion, with %s actions', async (acts) => {
		const page = await open(acts, { reducedMotion: true });
		try {
			for (const [top, names] of [
				[500, ['Más opciones']],
				[0, TOP[acts]]
			] as const) {
				await scroll(page, top);
				await expect.poll(() => seen(page)).toEqual(names);
				await page.settled();
				expect(await turning(page)).toBe(0);
			}
			expect(await calls(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('ends when the actions change or the screen becomes a computer', async () => {
		const page = await open('2');
		try {
			await turn(page, 500, ['Más opciones']);
			await page.raw.evaluate(() => (window as unknown as { change(next: object): void }).change({ acts: '1' }));
			await expect.poll(() => seen(page)).toEqual(['Crear elemento']);
			await end(page);
			await page.raw.evaluate(() => (window as unknown as { still: boolean; change(next: object): void }).change({ acts: '2' }));
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await expect.poll(() => turning(page)).toBe(0);
			await page.raw.evaluate('window.still = true');
			await turn(page, 0, ['Crear elemento', 'Buscar']);
			await page.raw.setViewportSize({ width: 1024, height: 844 });
			await expect.poll(() => turning(page)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('has an outline with forced colors', async () => {
		const page = await open('2');
		try {
			await page.raw.emulateMedia({ forcedColors: 'active' });
			await turn(page, 500, ['Más opciones']);
			const { fill, outline } = await drawn(page);
			expect(outline).not.toBe(fill);
			expect(outline).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await page.close();
		}
	});
});
