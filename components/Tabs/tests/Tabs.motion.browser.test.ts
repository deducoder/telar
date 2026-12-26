import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';
import { sameCurve } from '../../../tests/browser/motion';

afterAll(closeHarness);

interface Move {
	/** The tab whose content moves. */
	of: string;
	duration: number;
	delay: number;
	easing: string;
	opacity: number[];
	/** Where it is at each end, from its place to the right. */
	x: number[];
}
interface Look {
	/** The contents on screen, by their tab. */
	seen: string[];
	moves: Move[];
	/** What the control says is chosen, and what the product was told. */
	chosen: string;
	said: string;
}
type Step = { tap: string } | { product: true } | { finish: true } | { wait: true };

/** Does each step in the page and looks at the contents one frame after it. What moves is held there and ended by hand, so no look depends on the clock. */
const looks = (page: FixturePage, steps: Step[]) =>
	page.raw.evaluate(async (steps) => {
		const frame = () => new Promise((done) => requestAnimationFrame(done));
		const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
		const tabs = [...document.querySelectorAll<HTMLElement>('[role="tab"]')];
		const nameOf = (panel: HTMLElement) => document.getElementById(panel.getAttribute('aria-labelledby')!)!.textContent!;
		const found = [];
		for (const step of steps) {
			if ('tap' in step) tabs.find((tab) => tab.textContent === step.tap)!.click();
			else if ('product' in step) document.getElementById('product')!.click();
			else if ('finish' in step) for (const panel of panels) for (const one of panel.getAnimations()) one.finish();
			await frame();
			for (const panel of panels) for (const one of panel.getAnimations()) one.pause();
			found.push({
				seen: panels.filter((panel) => !panel.hidden).map(nameOf),
				moves: panels.flatMap((panel) =>
					panel.getAnimations().map((one) => {
						const { duration, delay, easing } = one.effect!.getTiming();
						const frames = (one.effect as KeyframeEffect).getKeyframes();
						return {
							of: nameOf(panel),
							duration: Number(duration),
							delay: delay!,
							easing: easing!,
							opacity: frames.map((one) => Number(one.opacity)),
							x: frames.map((one) => (!one.transform || one.transform === 'none' ? 0 : parseFloat(String(one.transform).slice('translateX('.length))))
						};
					})
				),
				chosen: tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')!.textContent!,
				said: document.getElementById('said')!.textContent!
			});
		}
		return found;
	}, steps) as Promise<Look[]>;

const tokens = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const style = getComputedStyle(document.querySelector('.telar')!);
		const read = (name: string) => style.getPropertyValue(name).trim();
		const time = (name: string) => parseFloat(read(name)) * (/\dms$/.test(read(name)) ? 1 : 1000);
		return { fast: time('--motion-fast'), base: time('--motion-base'), reveal: parseFloat(read('--move-reveal')), easeIn: read('--ease-in'), easeOut: read('--ease-out') };
	});

const open = (props: Record<string, string> = {}, reducedMotion = false) => openFixture('TabsFixture', { width: 390, height: 844, reducedMotion, props });

describe('the content of Tabs when the person goes to another tab', () => {
	for (const slow of ['', '1'])
		for (const [way, from, to, side] of [
			['ahead', '0', 'Notas', 1],
			['behind', '2', 'Resumen', -1]
		] as const) {
			it(`leaves away from a tab ${way} and, once it is gone, the new one comes from its side, with the motion of the tokens${slow && ' the page changed'}`, async () => {
				const page = await open({ current: from, slow });
				try {
					const { fast, base, reveal, easeIn, easeOut } = await tokens(page);
					const was = from === '0' ? 'Resumen' : 'Notas';
					const [leaving, arriving, rest] = await looks(page, [{ tap: to }, { finish: true }, { finish: true }]);

					expect(leaving.seen).toEqual([was]);
					expect(leaving.chosen).toBe(to);
					expect(leaving.moves).toMatchObject([{ of: was, duration: fast, delay: 0, opacity: [1, 0], x: [0, -side * reveal] }]);
					expect(sameCurve(leaving.moves[0].easing, easeIn), leaving.moves[0].easing).toBe(true);

					expect(arriving.seen).toEqual([to]);
					expect(arriving.moves).toMatchObject([{ of: to, duration: base, delay: 0, opacity: [0, 1], x: [side * reveal, 0] }]);
					expect(sameCurve(arriving.moves[0].easing, easeOut), arriving.moves[0].easing).toBe(true);

					expect(rest).toMatchObject({ seen: [to], moves: [], chosen: to });
				} finally {
					await page.close();
				}
			});
		}

	it('never shows two contents nor scrolls the page sideways while it changes', async () => {
		const page = await open();
		try {
			const frames = await page.raw.evaluate(async () => {
				const panels = [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')];
				(document.querySelectorAll('[role="tab"]')[2] as HTMLElement).click();
				const found = [];
				do {
					await new Promise((done) => requestAnimationFrame(done));
					found.push({ seen: panels.filter((panel) => !panel.hidden).length, wide: document.documentElement.scrollWidth > innerWidth });
				} while (panels.some((panel) => panel.getAnimations().length));
				return found;
			});
			expect(frames.length).toBeGreaterThan(2);
			expect(frames.filter((frame) => frame.seen !== 1 || frame.wide)).toEqual([]);
			expect(await page.raw.getByRole('tabpanel', { name: 'Notas' }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await open({}, true);
		try {
			const [leaving, arriving] = await looks(page, [{ tap: 'Archivos' }, { finish: true }]);
			expect(leaving.moves).toMatchObject([{ of: 'Resumen', opacity: [1, 0], x: [0, 0] }]);
			expect(arriving.moves).toMatchObject([{ of: 'Archivos', opacity: [0, 1], x: [0, 0] }]);
		} finally {
			await page.close();
		}
	});
});

describe('the content of Tabs when the product changes the tab', () => {
	it('only fades, since nobody touched a side', async () => {
		const page = await open();
		try {
			const [leaving, arriving] = await looks(page, [{ product: true }, { finish: true }]);
			expect(leaving.moves).toMatchObject([{ of: 'Resumen', opacity: [1, 0], x: [0, 0] }]);
			expect(arriving.moves).toMatchObject([{ of: 'Notas', opacity: [0, 1], x: [0, 0] }]);
			expect(arriving.said).toBe('');
		} finally {
			await page.close();
		}
	});

	it('only fades too when it goes to the tab it refused the person before', async () => {
		const page = await open({ refuse: '1' });
		try {
			const [refused, leaving, arriving] = await looks(page, [{ tap: 'Notas' }, { product: true }, { finish: true }]);
			expect(refused).toEqual({ seen: ['Resumen'], moves: [], chosen: 'Resumen', said: '2' });
			expect(leaving.moves).toMatchObject([{ of: 'Resumen', opacity: [1, 0], x: [0, 0] }]);
			expect(arriving.moves).toMatchObject([{ of: 'Notas', opacity: [0, 1], x: [0, 0] }]);
		} finally {
			await page.close();
		}
	});
});

describe('another tab asked in the middle of a change', () => {
	for (const [when, steps, to, said] of [
		['while the content before leaves', [{ tap: 'Archivos' }, { tap: 'Notas' }], 'Notas', '12'],
		['while the new content arrives', [{ tap: 'Archivos' }, { finish: true }, { tap: 'Notas' }], 'Notas', '12'],
		['back to the one it left', [{ tap: 'Archivos' }, { tap: 'Resumen' }], 'Resumen', '10']
	] as const) {
		it(`is seen at once, in its place, ${when}`, async () => {
			const page = await open({ slow: '1' });
			try {
				const found = await looks(page, [...steps]);
				// Something was on its way until then
				expect(found.at(-2)!.moves.length).toBe(1);
				expect(found.at(-1)).toEqual({ seen: [to], moves: [], chosen: to, said });
				// What was cut does not come back later: two frames more, and the same is seen
				expect((await looks(page, [{ finish: true }, { finish: true }])).at(-1)).toEqual({ seen: [to], moves: [], chosen: to, said });
			} finally {
				await page.close();
			}
		});
	}

	it('moves again with the next one, once it jumped', async () => {
		const page = await open({ slow: '1' });
		try {
			const found = await looks(page, [{ tap: 'Archivos' }, { tap: 'Notas' }, { tap: 'Resumen' }]);
			expect(found.at(-1)).toMatchObject({ seen: ['Notas'], moves: [{ of: 'Notas', opacity: [1, 0] }], chosen: 'Resumen' });
		} finally {
			await page.close();
		}
	});
});

describe('Tab pressed on a tab in the middle of a change', () => {
	/** The content that holds the focus, by its tab. */
	const holds = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const panel = document.activeElement!.closest('[role="tabpanel"]');
			return panel ? document.getElementById(panel.getAttribute('aria-labelledby')!)!.textContent : document.activeElement!.tagName;
		});
	/** The keyboard goes from Resumen to Archivos, and the change is held on its way. */
	const half = async (page: FixturePage, arriving: boolean) => {
		await page.raw.keyboard.press('Tab');
		await page.raw.keyboard.press('ArrowRight');
		const [now] = await looks(page, arriving ? [{ finish: true }] : [{ wait: true }]);
		expect(now).toMatchObject({ seen: [arriving ? 'Archivos' : 'Resumen'], moves: [{}], chosen: 'Archivos' });
	};

	for (const [when, arriving, calm] of [
		['while the content before leaves', false, false],
		['while the new content arrives', true, false],
		['while the content before leaves, with less motion', false, true]
	] as const) {
		it(`ends it there and takes the focus to the new content, ${when}`, async () => {
			const page = await open({ slow: '1' }, calm);
			try {
				await half(page, arriving);
				await page.raw.keyboard.press('Tab');
				const [now] = await looks(page, [{ wait: true }]);
				expect(await holds(page)).toBe('Archivos');
				expect(now).toMatchObject({ seen: ['Archivos'], moves: [], chosen: 'Archivos' });
				await looks(page, [{ finish: true }]);
				expect(await holds(page)).toBe('Archivos');
			} finally {
				await page.close();
			}
		});
	}

	it('lets it go on with Shift+Tab, which leaves the tabs the other way', async () => {
		const page = await open({ slow: '1' });
		try {
			await half(page, false);
			await page.raw.keyboard.press('Shift+Tab');
			expect((await looks(page, [{ wait: true }]))[0]).toMatchObject({ seen: ['Resumen'], moves: [{ of: 'Resumen' }] });
		} finally {
			await page.close();
		}
	});
});

describe('the content that leaves', () => {
	/** The contents the keyboard cannot go into, by their tab. */
	const shut = (page: FixturePage) =>
		page.raw.evaluate(() => [...document.querySelectorAll<HTMLElement>('[role="tabpanel"]')].filter((panel) => panel.inert).map((panel) => document.getElementById(panel.getAttribute('aria-labelledby')!)!.textContent));
	const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.textContent!.trim());

	for (const calm of [false, true]) {
		it(`is not reached with Shift+Tab from what follows the tabs${calm ? ', with less motion' : ''}`, async () => {
			const page = await open({ slow: '1', current: '1' }, calm);
			try {
				await page.raw.locator('#product').focus();
				expect((await looks(page, [{ product: true }]))[0]).toMatchObject({ seen: ['Archivos'], moves: [{}], chosen: 'Notas' });
				await page.raw.keyboard.press('Shift+Tab');
				expect(await focused(page)).toBe('Notas');
				expect((await looks(page, [{ finish: true }, { finish: true }])).at(-1)).toMatchObject({ seen: ['Notas'], moves: [] });
				expect(await focused(page)).toBe('Notas');
			} finally {
				await page.close();
			}
		});
	}

	for (const [way, calm, steps, tab] of [
		['a change that ends', false, [{ tap: 'Archivos' }, { finish: true }], false],
		['a change that ends, with less motion', true, [{ tap: 'Archivos' }, { finish: true }], false],
		['a change of the product', false, [{ product: true }, { finish: true }], false],
		['a jump to another tab', false, [{ tap: 'Archivos' }, { tap: 'Notas' }], false],
		['a jump back to it', false, [{ tap: 'Archivos' }, { tap: 'Resumen' }], false],
		['a change ended with Tab', false, [{ tap: 'Archivos' }], true]
	] as const) {
		it(`is out of reach only while it leaves: ${way} leaves none so`, async () => {
			const page = await open({ slow: '1' }, calm);
			try {
				await looks(page, [steps[0]]);
				expect(await shut(page)).toEqual(['Resumen']);
				await looks(page, steps.slice(1));
				if (tab) {
					await page.raw.getByRole('tab', { selected: true }).focus();
					await page.raw.keyboard.press('Tab');
				}
				expect(await shut(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	}

	it('keeps the focus that was already in it', async () => {
		const page = await open({ slow: '1', current: '1' });
		try {
			await page.raw.getByRole('link', { name: 'plano' }).focus();
			expect((await looks(page, [{ product: true }]))[0]).toMatchObject({ seen: ['Archivos'], moves: [{}] });
			expect(await focused(page)).toBe('plano');
		} finally {
			await page.close();
		}
	});
});
