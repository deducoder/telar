import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The colors of the page as the browser draws them, by the name of their token. */
const paints = (page: FixturePage) =>
	page.raw.evaluate(() =>
		Object.fromEntries(
			['--info', '--success', '--danger', '--text', '--text-muted', '--accent'].map((name) => {
				const probe = document.createElement('i');
				probe.style.color = `var(${name})`;
				document.querySelector('.telar')!.append(probe);
				const { color } = getComputedStyle(probe);
				probe.remove();
				return [color, name];
			})
		)
	);

/** The part of its track that a bar fills, whatever draws it. */
const filled = (page: FixturePage, within: string) =>
	page.raw.evaluate((within) => {
		const bar = document.querySelector(`${within} .track > i`)!;
		const track = bar.parentElement!.getBoundingClientRect();
		const { left, width } = bar.getBoundingClientRect();
		const [, right = '0'] = /^inset\(\S+ (?:calc\()?([\d.]+)/.exec(getComputedStyle(bar).clipPath) ?? [];
		const cut = /^inset\(\S+ [\d.]+%/.test(getComputedStyle(bar).clipPath) ? (width * parseFloat(right)) / 100 : parseFloat(right);
		return Math.round(((left - track.left + width - cut) / track.width) * 100);
	}, within);

describe('Progress, as it is drawn', () => {
	it('is the bar of a meter in the tone of its status, with its symbol of 16 next to what it says', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const names = await paints(page);
			const read = async (id: string) => {
				const bar = await page.style(`#${id} .track > i`, ['backgroundColor']);
				const end = await page.style(`#${id} .t-progress-end`, ['color', 'fontWeight']);
				const icon = page.raw.locator(`#${id} svg`);
				return [names[bar.backgroundColor], names[end.color], end.fontWeight, (await icon.count()) ? (await page.rect(`#${id} svg`)).width : 0, await filled(page, `#${id}`), (await page.rect(`#${id} .t-meter`)).height];
			};
			expect(await read('piece')).toEqual(['--info', '--text', '400', 0, 64, 36]);
			expect(await read('done')).toEqual(['--success', '--success', '500', 16, 100, 36]);
			expect(await read('four')).toEqual(['--success', '--success', '500', 16, 100, 36]);
			expect(await read('failed')).toEqual(['--danger', '--danger', '500', 16, 64, 36]);
		} finally {
			await page.close();
		}
	});

	it('keeps a long name away from its value, which stays in one line, and lets a long error take the lines it needs', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const [name, end] = [await page.rect('#long .t-meter > span > span'), await page.rect('#long .t-progress-end')];
			expect(end.left - name.right).toBeGreaterThanOrEqual(12);
			expect([name.height, end.height]).toEqual([40, 20]);
			const [box, error, short] = [await page.rect('#long-error'), await page.rect('#long-error .t-progress-end'), await page.rect('#long-error .t-meter > span > span')];
			expect(error.right).toBeCloseTo(box.right, 1);
			expect(error.left - short.right).toBeGreaterThanOrEqual(12);
			expect(error.height).toBeGreaterThan(20);
		} finally {
			await page.close();
		}
	});

	it('breaks a word that does not fit in what it says, and the page does not slide sideways', async () => {
		const page = await openFixture('ProgressFixture', { width: 320 });
		try {
			const right = (await page.rect('#word')).right;
			const ends = await page.raw.locator('#word .t-progress-end').evaluateAll((all) =>
				all.map((one) => {
					const text = document.createRange();
					text.selectNodeContents(one);
					return Math.max(...[...text.getClientRects()].map((rect) => rect.right));
				})
			);
			expect(ends).toHaveLength(2);
			for (const end of ends) expect(end).toBeLessThanOrEqual(right + 0.5);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
		} finally {
			await page.close();
		}
	});

	it('keeps the tone of what it says among other meters, with the bar and the letter they have there', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const names = await paints(page);
			const ends = await page.raw.locator('#group .t-progress-end').evaluateAll((all) => all.map((one) => [getComputedStyle(one).color, getComputedStyle(one).fontSize]));
			expect(ends.map(([color, size]) => [names[color], size])).toEqual([['--success', '15px'], ['--danger', '15px'], ['--text-muted', '15px']]);
			expect((await page.rect('#group .track')).height).toBe(6);
		} finally {
			await page.close();
		}
	});

	it('says its name in the color of the text among other meters, with and without what its value says', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const names = await paints(page);
			const colors = await page.raw.locator('#nameless .t-progress > span:first-child > span:first-child').evaluateAll((all) => all.map((one) => getComputedStyle(one).color));
			expect(colors.map((color) => names[color])).toEqual(['--text', '--text', '--text']);
		} finally {
			await page.close();
		}
	});

	it('is heard once, as a progressbar', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const heard = await page.raw.locator('#failed').ariaSnapshot();
			expect(heard).toContain('- progressbar "Subiendo 3 fotos"');
			expect(heard).not.toMatch(/- text|- img|meter/);
		} finally {
			await page.close();
		}
	});
});

/** Moves the piece on as a product does, and what moves in it right after. */
const go = (page: FixturePage, next: Record<string, unknown>) =>
	page.raw.evaluate(async (next) => {
		(window as unknown as { __go: (next: unknown) => void }).__go(next);
		await new Promise((resolve) => requestAnimationFrame(resolve));
		const curve = (name: string) => {
			const probe = document.createElement('i');
			probe.style.transitionTimingFunction = `var(${name})`;
			document.querySelector('.telar')!.append(probe);
			const { transitionTimingFunction } = getComputedStyle(probe);
			probe.remove();
			return transitionTimingFunction;
		};
		const out = curve('--ease-out');
		return document
			.querySelector('#piece')!
			.getAnimations({ subtree: true })
			.map((one) => {
				const { duration, easing } = one.effect!.getTiming();
				return [(one as CSSTransition).transitionProperty, duration, easing === out ? '--ease-out' : easing] as [string, number, string];
			})
			.sort(([a], [b]) => a.localeCompare(b));
	}, next);

describe('Progress, as it moves', () => {
	it('moves its bar with a clip in --motion-base and never its width', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const [width, track] = [(await page.rect('#piece .track > i')).width, (await page.rect('#piece .track')).width];
			expect(await go(page, { value: 80, valueLabel: '80 %' })).toEqual([['clip-path', 200, '--ease-out']]);
			expect([width, (await page.rect('#piece .track > i')).width]).toEqual([track, track]);
			await page.settled();
			expect(await filled(page, '#piece')).toBe(80);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('.telar')!.style.setProperty('--motion-base', '700ms'));
			expect(await go(page, { value: 90, valueLabel: '90 %' })).toEqual([['clip-path', 700, '--ease-out']]);
		} finally {
			await page.close();
		}
	});

	it('turns green as it gets to its end, and red where it was', async () => {
		const page = await openFixture('ProgressFixture');
		try {
			const names = await paints(page);
			const color = async () => names[(await page.style('#piece .track > i', ['backgroundColor'])).backgroundColor];
			expect(await color()).toBe('--info');
			expect(await go(page, { value: 64, error: 'Se detuvo' })).toEqual([['background-color', 150, '--ease-out']]);
			expect(await filled(page, '#piece')).toBe(64);
			await page.settled();
			expect(await color()).toBe('--danger');
			expect(await go(page, { value: 100, valueLabel: 'Listo' })).toEqual([['background-color', 150, '--ease-out'], ['clip-path', 200, '--ease-out']]);
			await page.settled();
			expect(await color()).toBe('--success');
		} finally {
			await page.close();
		}
	});

	it('is at its new value at once with less motion', async () => {
		const page = await openFixture('ProgressFixture', { reducedMotion: true });
		try {
			expect(await go(page, { value: 80 })).toEqual([]);
			expect(await filled(page, '#piece')).toBe(80);
		} finally {
			await page.close();
		}
	});
});

/** What the bar does while it has no value, and the part of its track where it is: its left edge and its width. */
const sweep = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const bar = document.querySelector<HTMLElement>('#piece .track > i')!;
		const track = bar.parentElement!.getBoundingClientRect();
		const place = () => {
			const { left, width } = bar.getBoundingClientRect();
			return [Math.round(((left - track.left) / track.width) * 100), Math.round((width / track.width) * 100)];
		};
		return bar.getAnimations().map((one) => {
			one.pause();
			const { duration, iterations, direction } = one.effect!.getComputedTiming();
			const at = [0, 0.5, 0.9999].map((part) => {
				one.currentTime = Number(duration) * part;
				return place();
			});
			return { duration, forever: iterations === Infinity, direction, from: at[0], to: at[2], between: at[1][0] > at[0][0] && at[1][0] < at[2][0] };
		});
	});

describe('Progress, while what is left is not known', () => {
	const unknown = { props: { start: '{}' } };

	it('sweeps its bar without end in --motion-pulse, from before its track to after it', async () => {
		const page = await openFixture('ProgressFixture', unknown);
		try {
			expect(await sweep(page)).toEqual([{ duration: 1600, forever: true, direction: 'normal', from: [-40, 40], to: [100, 40], between: true }]);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('.telar')!.style.setProperty('--motion-pulse', '2s'));
			expect((await sweep(page))[0].duration).toBe(2000);
		} finally {
			await page.close();
		}
	});

	it('stays still at the half with less motion, with its text in sight', async () => {
		const page = await openFixture('ProgressFixture', { ...unknown, reducedMotion: true });
		try {
			expect(await sweep(page)).toEqual([]);
			expect(await filled(page, '#piece')).toBe(50);
			// The bar at the half says nothing of how far it is, so the name is all there is to explain it, seen and heard
			expect(await page.raw.locator('#piece').getByText('Subiendo 3 fotos').isVisible()).toBe(true);
			expect((await page.raw.locator('#piece').innerText()).trim()).toBe('Subiendo 3 fotos');
			expect(await page.raw.locator('#piece :is(svg, .t-progress-end)').count()).toBe(0);
			expect(await page.raw.locator('#piece').ariaSnapshot()).toBe('- progressbar "Subiendo 3 fotos"');
			expect(await page.attribute('#piece .t-progress', 'aria-valuenow')).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('is heard once, as a progressbar with its name and with no value', async () => {
		const page = await openFixture('ProgressFixture', unknown);
		try {
			expect(await page.raw.locator('#piece').ariaSnapshot()).toBe('- progressbar "Subiendo 3 fotos"');
			for (const name of ['valuenow', 'valuemin', 'valuemax', 'valuetext']) expect(await page.attribute('#piece .t-progress', `aria-${name}`), name).toBeNull();
		} finally {
			await page.close();
		}
	});

	it('stops at the half in danger when it fails', async () => {
		const page = await openFixture('ProgressFixture', { props: { start: '{"error":"Se detuvo"}' } });
		try {
			expect(await sweep(page)).toEqual([]);
			expect(await filled(page, '#piece')).toBe(50);
			expect((await paints(page))[(await page.style('#piece .track > i', ['backgroundColor'])).backgroundColor]).toBe('--danger');
		} finally {
			await page.close();
		}
	});

	it('is in its place at once when its value is known', async () => {
		const page = await openFixture('ProgressFixture', unknown);
		try {
			expect(await go(page, { value: 30, valueLabel: '30 %' })).toEqual([]);
			expect(await filled(page, '#piece')).toBe(30);
		} finally {
			await page.close();
		}
	});
});
