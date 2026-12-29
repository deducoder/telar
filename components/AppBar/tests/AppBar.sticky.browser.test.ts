import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
const NAME = '.t-appbar-name';
const open = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('AppBarFixture', { ...phone, ...options, props: { sticky: 'yes', back: 'yes', acts: '2', lines: '40', ...props } });

/** Scrolls the page, or the box that holds the head, and waits for what follows it. */
async function scroll(page: FixturePage, top: number, box = false): Promise<void> {
	await page.raw.evaluate(([top, box]) => (box ? document.querySelector('#page')! : document.scrollingElement!).scrollTo(0, top as number), [top, box] as const);
	await page.settled();
}
/** What a color of the stylesheet is in this page. */
const paint = (page: FixturePage, color: string) =>
	page.raw.evaluate((color) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style.color = color;
		const now = getComputedStyle(probe).color;
		probe.remove();
		return now;
	}, color);
/** Where the buttons are in the window, and how the head looks. */
const look = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const top = (selector: string) => Math.round(document.querySelector(selector)!.getBoundingClientRect().top * 10) / 10;
		const face = (selector: string) => {
			const { backgroundColor, boxShadow } = getComputedStyle(document.querySelector(selector)!);
			return { backgroundColor, boxShadow };
		};
		return {
			tops: [top('.t-appbar-back a'), top('.t-headpill')],
			back: face('.t-appbar-back a'),
			pill: face('.t-headpill'),
			named: getComputedStyle(document.querySelector('.t-appbar-name')!).visibility === 'visible',
			title: top('.t-appbar h1')
		};
	});
/** Every color drawn in a box of the window. */
async function colors(page: FixturePage, clip: { x: number; y: number; width: number; height: number }) {
	const { data } = PNG.sync.read(await page.raw.screenshot({ clip }));
	const all = new Set<string>();
	for (let at = 0; at < data.length; at += 4) all.add([data[at], data[at + 1], data[at + 2]].join());
	return [...all];
}

for (const theme of ['light', 'dark'] as const) {
	describe(`a sticky AppBar while the page scrolls (${theme})`, () => {
		it('keeps its buttons where they were with the surface and the line of the tab bar, brings the title to their middle, and is at the top as it began', async () => {
			const page = await open({}, { theme });
			try {
				const before = await look(page);
				expect(before).toMatchObject({ tops: [20, 20], named: false, back: { boxShadow: 'none' }, pill: { boxShadow: 'none' } });
				await scroll(page, 400);
				const after = await look(page);
				expect(after.tops).toEqual(before.tops);
				const [raised, line] = [await paint(page, 'var(--surface-raised)'), await paint(page, 'var(--line)')];
				for (const one of [after.back, after.pill]) expect(one).toEqual({ backgroundColor: raised, boxShadow: `${line} 0px 0px 0px 1px` });
				expect(after.named).toBe(true);
				expect(await page.style(NAME, ['fontSize', 'lineHeight', 'fontWeight', 'opacity'])).toEqual({ fontSize: '16px', lineHeight: '24px', fontWeight: '500', opacity: '1' });
				expect((await page.style(NAME, ['fontFamily'])).fontFamily).toContain('IBM Plex Sans');
				await scroll(page, 0);
				expect(await look(page)).toEqual(before);
			} finally {
				await page.close();
			}
		});

		it('lets nothing of the page be seen behind the title nor over it', async () => {
			const page = await open({}, { theme });
			try {
				await scroll(page, 400);
				// Between the arrow and the title, from the edge of the window to the end of the buttons
				expect(await colors(page, { x: 66, y: 0, width: 40, height: 64 })).toHaveLength(1);
				expect((await colors(page, { x: 66, y: 110, width: 40, height: 64 })).length).toBeGreaterThan(0);
				// Its first pixels belong to the corner of the window that WebKit draws
				expect(await colors(page, { x: 2, y: 2, width: 12, height: 62 })).toHaveLength(1);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a sticky AppBar', () => {
	it('is, before the page scrolls, just as one that is not', async () => {
		const read = async (sticky: string) => {
			const page = await open({ sticky, subtitle: 'Los de hoy' });
			try {
				return await Promise.all(['.t-appbar h1', '.t-appbar p', '.t-appbar-back a', '.t-headpill', '#content', '#row-40'].map((one) => page.rect(one)));
			} finally {
				await page.close();
			}
		};
		expect(await read('yes')).toEqual(await read(''));
	});

	it('writes the name in the middle of the screen, heard only as the title of the screen', async () => {
		const page = await open({ acts: '1' });
		try {
			await scroll(page, 400);
			const middle = await page.raw.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector('.t-appbar-name')!);
				const { left, right } = range.getBoundingClientRect();
				return (left + right) / 2;
			});
			expect(Math.abs(middle - 195)).toBeLessThan(1);
			expect(await page.raw.getByRole('heading').count()).toBe(1);
			expect(await page.attribute(NAME, 'aria-hidden')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('brings the title of a screen with no way back, and of one with no buttons at all', async () => {
		for (const props of [{ back: '' }, { back: '', acts: '0' }] as Record<string, string>[]) {
			const page = await open(props);
			try {
				expect(await page.style(NAME, ['visibility'])).toEqual({ visibility: 'hidden' });
				await scroll(page, 400);
				expect(await page.style(NAME, ['visibility'])).toEqual({ visibility: 'visible' });
				const { top, height } = await page.rect('.t-appbar-now');
				expect([top, height]).toEqual([20, 44]);
			} finally {
				await page.close();
			}
		}
	});

	it('does the same in a box that scrolls, at any place of the page', async () => {
		const page = await open({ box: 'yes' });
		try {
			const before = await look(page);
			await scroll(page, 300, true);
			const after = await look(page);
			expect(after.tops).toEqual(before.tops);
			expect(after.named).toBe(true);
			await scroll(page, 0, true);
			expect(await look(page)).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('goes away with the page when it is not sticky', async () => {
		const page = await open({ sticky: '' });
		try {
			await scroll(page, 400);
			expect((await page.rect('.t-appbar')).bottom).toBeLessThan(0);
			expect(await page.raw.locator(NAME).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('keeps to itself a touch on its line, and lets the ones under it reach the page', async () => {
		const page = await open();
		try {
			await scroll(page, 400);
			const under = (x: number, y: number) => page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)!.closest('#list'), [x, y]);
			expect(await under(195, 42)).toBe(false);
			expect(await under(100, 42)).toBe(false);
			expect(await under(195, 72)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('leaves in sight what takes the focus while the page goes up', async () => {
		const page = await open();
		try {
			await scroll(page, 700);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('#row-16')!.focus({ preventScroll: true }));
			for (let at = 0; at < 8; at++) {
				await page.raw.keyboard.press('Shift+Tab');
				await page.settled();
				const top = await page.raw.evaluate(() => document.activeElement!.getBoundingClientRect().top);
				expect(top, `${await page.raw.evaluate(() => document.activeElement!.id)}`).toBeGreaterThanOrEqual(64);
			}
		} finally {
			await page.close();
		}
	});

	it('changes at once for a person who asked for less motion', async () => {
		const times = (page: FixturePage) =>
			page.raw.evaluate(() => [getComputedStyle(document.querySelector('.t-appbar-name')!), getComputedStyle(document.querySelector('.t-appbar-row')!, '::before'), getComputedStyle(document.querySelector('.t-headpill')!), getComputedStyle(document.querySelector('.t-appbar-back a')!)].map((one) => Math.max(...one.transitionDuration.split(',').map(parseFloat))));
		const still = await open({}, { reducedMotion: true });
		try {
			expect(await times(still)).toEqual([0, 0, 0, 0]);
		} finally {
			await still.close();
		}
		const page = await open();
		try {
			// The surface follows the scroll and has no time of its own
			expect(await times(page)).toEqual([0.15, 0, 0.15, 0.15]);
		} finally {
			await page.close();
		}
	});

	it('stays under the clock of an iPhone, with nothing of the page seen beside it', async () => {
		const page = await open();
		try {
			// The browser of a test has no safe area: the stylesheet is given the one of an iPhone
			await page.raw.evaluate(() => {
				for (const one of document.querySelectorAll('style')) if (one.textContent!.includes('.t-appbar')) one.textContent = one.textContent!.replaceAll('env(safe-area-inset-top,0px)', '47px');
			});
			await scroll(page, 400);
			const { tops } = await look(page);
			expect(Math.min(...tops)).toBeGreaterThanOrEqual(47);
			expect(await colors(page, { x: 66, y: 0, width: 40, height: 47 })).toHaveLength(1);
		} finally {
			await page.close();
		}
	});

	for (const back of ['yes', ''])
		it(`keeps where it is a button of the product that is taller than the line, ${back ? 'with' : 'without'} a way back`, async () => {
			const page = await open({ own: 'tall', back });
			try {
				const before = await page.rect('#own');
				expect(before.height).toBe(48);
				await scroll(page, 400);
				expect(await page.rect('#own')).toEqual(before);
			} finally {
				await page.close();
			}
		});

	for (const [width, touch] of [[390, true], [1280, false], [1280, true]] as const)
		it(`leaves in sight what takes the focus while a box of the product goes up, at ${width}${touch ? ' with touch' : ''}`, async () => {
			const page = await open({ box: 'yes' }, { width, touch });
			try {
				await scroll(page, 700, true);
				await page.raw.evaluate(() => document.querySelector<HTMLElement>('#row-18')!.focus({ preventScroll: true }));
				const line = await page.rect('.t-appbar-row');
				for (let at = 0; at < 8; at++) {
					await page.raw.keyboard.press('Shift+Tab');
					await page.settled();
					const top = await page.raw.evaluate(() => document.activeElement!.getBoundingClientRect().top);
					expect(top, `${await page.raw.evaluate(() => document.activeElement!.id)}`).toBeGreaterThanOrEqual(line.bottom + (width === 1280 ? 16 : 0));
				}
				// The focus that reaches its own buttons leaves the box where it is
				const before = await page.raw.evaluate(() => document.querySelector('#page')!.scrollTop);
				await page.raw.evaluate(() => document.querySelector<HTMLElement>('#row-1')!.focus({ preventScroll: true }));
				await page.raw.keyboard.press('Shift+Tab');
				await page.settled();
				expect(await page.raw.evaluate(() => [!!document.activeElement!.closest('.t-appbar'), document.querySelector('#page')!.scrollTop])).toEqual([true, before]);
			} finally {
				await page.close();
			}
		});

	it('gives back the room it took in the box when it no longer stays', async () => {
		const page = await open({ box: 'yes' });
		try {
			const room = () => page.raw.evaluate(() => document.querySelector<HTMLElement>('#page')!.style.scrollPaddingTop);
			expect(await room()).not.toBe('');
			await page.raw.evaluate(() => (window as unknown as { change: (next: object) => void }).change({ sticky: '' }));
			await page.settled();
			expect(await room()).toBe('');
		} finally {
			await page.close();
		}
	});

	it('gives the look of the line to a button of the product, and not to those of the sheet it opens', async () => {
		const page = await open({ own: 'sheet' });
		try {
			const faces = () => Promise.all(['#own', '#inside'].map((one) => page.style(one, ['backgroundColor', 'boxShadow', 'transitionDuration'])));
			const [own, inside] = await faces();
			await scroll(page, 400);
			const [after, still] = await faces();
			expect(after).not.toEqual(own);
			expect(still).toEqual(inside);
		} finally {
			await page.close();
		}
	});
});
