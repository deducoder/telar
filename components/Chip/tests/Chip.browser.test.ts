import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (given: object, options: OpenOptions = {}) => openFixture('ChipFixture', { ...options, props: { given: JSON.stringify(given), ...options.props } });
const chip = (page: FixturePage) => page.raw.locator('.t-chip');
/** What the browser computes for a color written with the tokens. */
const painted = (page: FixturePage, property: 'color' | 'backgroundColor', value: string) =>
	page.raw.evaluate(([property, value]) => {
		const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
		probe.style[property as 'color'] = value;
		const found = getComputedStyle(probe)[property as 'color'];
		probe.remove();
		return found;
	}, [property, value]);
const widths = [['a phone', 390], ['a computer', 1280]] as const;

/** Where the text of the chip starts, as it is drawn, and what surrounds it. */
const drawn = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const round = (value: number) => Math.round(value * 10) / 10;
		const box = document.querySelector('.t-chip')!.getBoundingClientRect();
		const text = document.createRange();
		text.selectNodeContents(document.querySelector('.t-chip-label')!);
		const label = text.getBoundingClientRect();
		const mark = document.querySelector('.t-chip-mark')!.getBoundingClientRect();
		return { width: round(box.width), height: box.height, text: round(label.left - box.left), after: round(box.right - label.right), mark: [round(mark.left - box.left), round(mark.width)], next: round(document.querySelector('#next')!.getBoundingClientRect().left) };
	});

describe('Chip that filters', () => {
	it.each(widths)('is turned on and off by a touch, tells the product, and keeps its width and its neighbor in place, on %s', async (_, width) => {
		const page = await open({}, { width, touch: width < 720 });
		try {
			const told = () => page.attribute('.telar', 'data-pressed');
			const off = await drawn(page);
			expect(off).toMatchObject({ height: 40, text: 20, after: 20 });
			expect(await page.raw.getByRole('button', { name: 'Activos', pressed: false }).count()).toBe(1);
			expect(await page.style('.t-chip-mark', ['opacity'])).toEqual({ opacity: '0' });

			await (width < 720 ? chip(page).tap() : chip(page).click());
			await page.settled();
			expect(await page.raw.getByRole('button', { name: 'Activos', pressed: true }).count()).toBe(1);
			expect(await told()).toBe('true');
			// The circle with its check, 8 from the edge, and the text 5 after it
			expect(await drawn(page)).toEqual({ ...off, text: 31, after: 9, mark: [8, 18] });
			expect(await page.style('.t-chip-mark', ['opacity', 'scale', 'translate'])).toEqual({ opacity: '1', scale: 'none', translate: 'none' });
			expect((await page.style('.t-chip', ['fontWeight'])).fontWeight).toBe('400');

			await (width < 720 ? chip(page).tap() : chip(page).click());
			await page.settled();
			expect(await told()).toBe('false');
			expect(await drawn(page)).toEqual(off);
		} finally {
			await page.close();
		}
	});

	it('has its check in a circle filled with the accent', async () => {
		for (const theme of ['light', 'dark'] as const) {
			const page = await open({ pressed: true }, { theme });
			try {
				const probe = await page.raw.evaluate(() => {
					const one = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					one.style.cssText = 'background:var(--accent);color:var(--on-accent)';
					const { backgroundColor, color } = getComputedStyle(one);
					one.remove();
					return { backgroundColor, color, borderTopLeftRadius: '999px' };
				});
				expect(await page.style('.t-chip-mark', ['backgroundColor', 'color', 'borderTopLeftRadius'])).toEqual(probe);
			} finally {
				await page.close();
			}
		}
	});

	it('is as wide while it turns on: only its color, its text and its circle move, and nothing slides with less motion', async () => {
		for (const [reducedMotion, slides] of [[false, true], [true, false]] as const) {
			const page = await open({}, { reducedMotion });
			try {
				const found = await page.raw.evaluate(async () => {
					const one = document.querySelector<HTMLElement>('.t-chip')!;
					const { width } = one.getBoundingClientRect();
					one.click();
					await new Promise((done) => requestAnimationFrame(done));
					const moves = one.getAnimations({ subtree: true }).map((each) => (each as CSSTransition).transitionProperty);
					const widths = new Set<number>();
					while (one.getAnimations({ subtree: true }).length) {
						widths.add(one.getBoundingClientRect().width);
						await new Promise((done) => requestAnimationFrame(done));
					}
					return { moves: [...new Set(moves)].sort(), same: [...widths].every((each) => each === width) };
				});
				expect(found.same).toBe(true);
				expect(found.moves).toEqual(slides ? ['background-color', 'color', 'opacity', 'scale', 'translate'] : ['background-color', 'color', 'opacity']);
			} finally {
				await page.close();
			}
		}
	});

	it('follows the product, that turns it on, off or changes its text', async () => {
		const page = await open({});
		try {
			const change = (next: object) => page.raw.evaluate((next) => (window as unknown as { change: (next: object) => void }).change(next), next);
			await change({ pressed: true });
			expect(await chip(page).getAttribute('aria-pressed')).toBe('true');
			await change({ pressed: false, label: 'En pausa' });
			expect(await page.raw.getByRole('button', { name: 'En pausa', pressed: false }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('answers the keyboard, with its ring outside, and never sends the form it is in', async () => {
		const page = await open({});
		try {
			await page.raw.keyboard.press('Tab');
			await page.settled();
			const ring = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.cssText = 'outline:1.5px solid var(--accent);outline-offset:2px';
				const { outline, outlineOffset } = getComputedStyle(probe);
				probe.remove();
				return { outline, outlineOffset };
			});
			expect(await page.raw.evaluate(() => document.activeElement!.className)).toContain('t-chip');
			expect(await page.style('.t-chip', ['outline', 'outlineOffset'])).toEqual(ring);
			await page.raw.keyboard.press('Space');
			expect(await page.attribute('.telar', 'data-pressed')).toBe('true');
			await page.raw.keyboard.press('Enter');
			expect(await page.attribute('.telar', 'data-pressed')).toBe('false');
			expect(await page.attribute('.telar', 'data-sent')).toBe('0');
		} finally {
			await page.close();
		}
	});
});

describe('Chip that filters, with something at its start', () => {
	/** What goes at the start and its check, each one with how much of it is seen. */
	const starts = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const box = document.querySelector('.t-chip')!.getBoundingClientRect();
			const all = [...document.querySelector('.t-chip-start')!.children].map((one) => {
				const { left, top, width, height } = one.getBoundingClientRect();
				return { at: [left - box.left, top - box.top, width, height], seen: getComputedStyle(one).opacity };
			});
			return { first: all[0], mark: all[1] };
		});

	it.each([
		['symbol', { at: [12, 10, 20, 20] }, [13, 11, 18, 18], 38, 16],
		['avatar', { at: [4, 4, 32, 32] }, [4, 4, 32, 32], 44, 16]
	] as const)('puts the check in the place of the %s, and moves neither the text nor what is next to it', async (begins, first, mark, text, after) => {
		for (const [, width] of widths) {
			const page = await open({}, { width, touch: width < 720, props: { begins } });
			try {
				const off = await drawn(page);
				expect(off).toMatchObject({ height: 40, text, after });
				expect(await starts(page)).toMatchObject({ first: { ...first, seen: '1' }, mark: { seen: '0' } });
				await chip(page).click();
				await page.settled();
				expect(await drawn(page)).toEqual({ ...off, mark: [mark[0], mark[2]] });
				expect(await starts(page)).toEqual({ first: { at: expect.anything(), seen: '0' }, mark: { at: mark, seen: '1' } });
				await chip(page).click();
				await page.settled();
				expect(await drawn(page)).toEqual(off);
			} finally {
				await page.close();
			}
		}
	});

	it('goes from the symbol to the check one after the other, and never moves the text on the way', async () => {
		const page = await open({}, { props: { begins: 'symbol' } });
		try {
			const found = await page.raw.evaluate(async () => {
				const [one, symbol, mark, label] = ['.t-chip', '.t-chip-start>:first-child', '.t-chip-start>.t-chip-mark', '.t-chip-label'].map((each) => document.querySelector<HTMLElement>(each)!);
				one.click();
				await new Promise((done) => requestAnimationFrame(done));
				const all = one.getAnimations({ subtree: true });
				for (const each of all) each.pause();
				const at = (time: number) => {
					for (const each of all) each.currentTime = time;
					return [symbol, mark].map((each) => Number(getComputedStyle(each).opacity));
				};
				const seen = [at(0), at(75), at(150)];
				return { seen, text: label.getAnimations().length };
			});
			expect(found).toEqual({ seen: [[1, 0], [0, 0], [0, 1]], text: 0 });
		} finally {
			await page.close();
		}
	});

	it('only fades from one to the other with less motion', async () => {
		const page = await open({}, { reducedMotion: true, props: { begins: 'symbol' } });
		try {
			const scales = () => page.raw.locator('.t-chip-start>*').evaluateAll((all) => all.map((one) => [getComputedStyle(one).scale, getComputedStyle(one).transitionProperty]));
			expect(await scales()).toEqual([['none', 'opacity'], ['none', 'opacity']]);
			await chip(page).click();
			expect(await scales()).toEqual([['none', 'opacity'], ['none', 'opacity']]);
		} finally {
			await page.close();
		}
	});

	it('has an Avatar at 32 whatever its size, and says its name only once', async () => {
		const page = await open({ label: 'Ana Ruiz' }, { props: { begins: 'avatar' } });
		try {
			expect(await page.style('.t-avatar', ['width', 'fontSize'])).toEqual({ width: '32px', fontSize: '13px' });
			expect((await page.raw.locator('#box').ariaSnapshot()).split('\n')[0]).toBe('- button "Ana Ruiz"');
		} finally {
			await page.close();
		}
	});
});

/** How much of the page around a control answers for it, by asking each half pixel what is there. */
const touched = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => {
		const one = document.querySelector(selector)!;
		const box = one.getBoundingClientRect();
		const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
		const reach = (dx: number, dy: number) => {
			let far = 0;
			while (one.contains(document.elementFromPoint(x + dx * (far + 0.5), y + dy * (far + 0.5)))) far += 0.5;
			return far;
		};
		return { width: Math.round(reach(-1, 0) + reach(1, 0)), height: Math.round(reach(0, -1) + reach(0, 1)) };
	}, selector);

describe('Chip that says how many there are', () => {
	it.each([[false], [true]])('puts the number at the end, after the text, and says it with its name, on or off: %s', async (pressed) => {
		const page = await open({ count: 12, pressed });
		try {
			const found = await page.raw.evaluate(() => {
				const [box, label, count] = ['.t-chip', '.t-chip-label', '.t-chip-count'].map((one) => document.querySelector(one)!.getBoundingClientRect());
				return { after: count.left - label.right, end: box.right - count.right, last: document.querySelector('.t-chip')!.lastElementChild!.className };
			});
			expect(found).toEqual({ after: 6, end: pressed ? 9 : 20, last: 't-chip-count' });
			expect(await page.raw.getByRole('button', { name: 'Activos 12', exact: true }).count()).toBe(1);
			const [chip, count] = [await page.style('.t-chip', ['color']), await page.style('.t-chip-count', ['color'])];
			expect(chip.color === count.color).toBe(pressed);
		} finally {
			await page.close();
		}
	});

	it('says that there are none, and keeps the number whole when the text is cut', async () => {
		const page = await open({ count: 0, label: 'Entregas programadas para la próxima semana' }, { props: { wide: '200' } });
		try {
			await page.raw.evaluate(() => document.querySelector('#next')!.remove());
			const [box, count] = [await page.rect('.t-chip'), await page.rect('.t-chip-count')];
			expect(await page.raw.locator('.t-chip-count').innerText()).toBe('0');
			expect([box.width, Math.round(box.right - count.right)]).toEqual([200, 20]);
		} finally {
			await page.close();
		}
	});
});

describe('Chip in its two sizes', () => {
	it.each([
		['default', 40, 20, { text: 31, after: 9, mark: [8, 18] }],
		['small', 32, 16, { text: 26, after: 6, mark: [6, 16] }]
	] as const)('%s is %i tall, keeps its width when it turns on, and is touched in 44', async (size, height, side, on) => {
		for (const [, width] of widths) {
			const page = await open({ size }, { width, touch: width < 720 });
			try {
				const off = await drawn(page);
				expect(off).toMatchObject({ height, text: side, after: side });
				expect((await touched(page, '.t-chip')).height).toBe(44);
				await chip(page).click();
				await page.settled();
				expect(await drawn(page)).toEqual({ ...off, ...on });
			} finally {
				await page.close();
			}
		}
	});

	it('is touched in 44 across too, with a single letter', async () => {
		const page = await open({ size: 'small', label: 'I' });
		try {
			expect((await page.rect('.t-chip')).width).toBeLessThan(44);
			expect(await touched(page, '.t-chip')).toEqual({ width: 44, height: 44 });
		} finally {
			await page.close();
		}
	});

	it.each([
		['symbol', [8, 6, 20, 20], [10, 8, 16, 16], 34],
		['avatar', [0, 0, 32, 32], [0, 0, 32, 32], 40]
	] as const)('small with a %s puts the check in its place too', async (begins, first, mark, text) => {
		const page = await open({ size: 'small' }, { props: { begins } });
		try {
			const places = () =>
				page.raw.evaluate(() => {
					const box = document.querySelector('.t-chip')!.getBoundingClientRect();
					return [...document.querySelector('.t-chip-start')!.children].map((one) => one.getBoundingClientRect()).map(({ left, top, width, height }) => [left - box.left, top - box.top, width, height]);
				});
			const off = await drawn(page);
			expect(off).toMatchObject({ height: 32, text, after: 12 });
			expect((await places())[0]).toEqual(first);
			await chip(page).click();
			await page.settled();
			expect(await drawn(page)).toEqual({ ...off, mark: [mark[0], mark[2]] });
			expect((await places())[1]).toEqual(mark);
		} finally {
			await page.close();
		}
	});
});

describe('Chip that is removed', () => {
	const removable = (given: object = {}, options: OpenOptions = {}) => open(given, { ...options, props: { takes: 'yes', ...options.props } });
	/** The color of a value of Telar as the page writes it. */
	it.each([
		['default', 40, 32, 4, 16, 18],
		['small', 32, 28, 2, 12, 16]
	] as const)('%s has an X in a soft circle at its end, touched in 44 by 44', async (size, height, button, end, side, circle) => {
		for (const [, width] of widths) {
			const page = await removable({ size }, { width, touch: width < 720 });
			try {
				const [box, x] = [await page.rect('.t-chip'), await page.rect('.t-chip-x')];
				expect([box.height, x.width, x.height, box.right - x.right, x.top - box.top]).toEqual([height, button, button, end, (height - button) / 2]);
				expect(await drawn(page)).toMatchObject({ text: side, mark: [expect.any(Number), circle] });
				expect(await touched(page, '.t-chip-x')).toEqual({ width: 44, height: 44 });
				expect((await page.style('.t-chip-mark', ['backgroundColor'])).backgroundColor).toBe(await painted(page, 'backgroundColor', 'color-mix(in srgb,var(--text) 14%,transparent)'));
			} finally {
				await page.close();
			}
		}
	});

	it('is only touched in its X: neither its text nor its symbol does anything', async () => {
		for (const [, width] of widths) {
			const page = await removable({ label: 'Papelería fina' }, { width, touch: width < 720, props: { begins: 'symbol' } });
			try {
				const press = async (x: number, y: number) => (width < 720 ? page.raw.touchscreen.tap(x, y) : page.raw.mouse.click(x, y));
				const middle = async (selector: string) => {
					const { left, top, width, height } = await page.rect(selector);
					return [left + width / 2, top + height / 2] as const;
				};
				for (const part of ['.t-chip-start', '.t-chip-label']) {
					expect(await page.raw.evaluate(([x, y]) => !!document.elementFromPoint(x, y)!.closest('button'), await middle(part)), part).toBe(false);
					await press(...(await middle(part)));
				}
				expect(await page.attribute('.telar', 'data-asked')).toBe('0');
				expect(await page.style('.t-chip', ['cursor'])).not.toEqual({ cursor: 'pointer' });
				await press(...(await middle('.t-chip-x')));
				expect(await page.attribute('.telar', 'data-asked')).toBe('1');
			} finally {
				await page.close();
			}
		}
	});

	it('is a text and a button that says what it removes, and nothing that is pressed', async () => {
		const page = await removable({ label: 'Diseño' });
		try {
			const buttons = page.raw.locator('#box').getByRole('button');
			expect(await buttons.count()).toBe(1);
			expect((await page.raw.locator('#box').ariaSnapshot()).split('\n').slice(0, 2)).toEqual(['- text: Diseño', '- button "Quitar Diseño"']);
			expect(await page.raw.locator('#box [aria-pressed]').count()).toBe(0);
			// The keyboard reaches it too, and it does not send the form
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Enter');
			await page.raw.keyboard.press('Space');
			expect(await page.attribute('.telar', 'data-asked')).toBe('2');
			expect(await page.attribute('.telar', 'data-sent')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('stays whole when the product does not remove it', async () => {
		const page = await removable();
		try {
			const look = () => page.style('.t-chip', ['opacity', 'backgroundColor', 'width', 'pointerEvents']);
			const before = await look();
			await page.raw.locator('.t-chip-x').click();
			await page.settled();
			expect(await look()).toEqual(before);
			expect(await page.raw.locator('.t-chip').evaluate((one) => [(one as HTMLElement).inert, one.getAnimations({ subtree: true }).filter((each) => each.playState !== 'finished').length])).toEqual([false, 0]);
		} finally {
			await page.close();
		}
	});

	it('answers in the circle of its X to the mouse, the press and the keyboard, with its ring inside the chip', async () => {
		const page = await removable();
		try {
			const circle = async () => {
				await page.settled();
				return page.style('.t-chip-mark', ['backgroundColor', 'color']);
			};
			await page.raw.locator('.t-chip-x').hover();
			expect((await circle()).backgroundColor).toBe(await painted(page, 'backgroundColor', 'color-mix(in srgb,var(--text) 26%,transparent)'));
			await page.raw.mouse.down();
			expect(await circle()).toEqual({ backgroundColor: await painted(page, 'backgroundColor', 'var(--text)'), color: await painted(page, 'color', 'var(--surface)') });
			await page.raw.mouse.up();
			await page.raw.keyboard.press('Shift+Tab');
			await page.raw.keyboard.press('Tab');
			const ring = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.cssText = 'outline:1.5px solid var(--accent)';
				const { outline, outlineOffset } = getComputedStyle(probe);
				probe.remove();
				return { outline, outlineOffset };
			});
			expect(await page.style('.t-chip-x', ['outline', 'outlineOffset'])).toEqual(ring);
		} finally {
			await page.close();
		}
	});

	it('keeps no color of the finger after a touch', async () => {
		const page = await removable({}, { touch: true, width: 390 });
		try {
			const rest = await page.style('.t-chip-mark', ['backgroundColor', 'color']);
			await page.raw.locator('.t-chip-x').tap();
			await page.settled();
			expect(await page.attribute('.telar', 'data-asked')).toBe('1');
			expect(await page.style('.t-chip-mark', ['backgroundColor', 'color'])).toEqual(rest);
		} finally {
			await page.close();
		}
	});

	it('looks turned off and removes nothing when it is off', async () => {
		const page = await removable({ disabled: true });
		try {
			const x = page.raw.locator('.t-chip-x');
			const rest = await page.style('.t-chip-mark', ['backgroundColor', 'color']);
			// Whole at half, and its X with it, not twice
			expect(await page.style('.t-chip', ['color', 'opacity'])).toEqual({ color: await painted(page, 'color', 'var(--text)'), opacity: '0.5' });
			expect(await page.style('.t-chip-x', ['opacity', 'cursor'])).toEqual({ opacity: '1', cursor: 'not-allowed' });
			await x.hover({ force: true });
			await page.raw.mouse.down();
			await page.settled();
			expect(await page.style('.t-chip-mark', ['backgroundColor', 'color'])).toEqual(rest);
			await page.raw.mouse.up();
			expect(await page.attribute('.telar', 'data-asked')).toBe('0');
			expect(await x.isDisabled()).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('cuts a long text and keeps its X whole', async () => {
		const page = await removable({ label: 'Papelería para la próxima semana' }, { props: { wide: '180', begins: 'avatar' } });
		try {
			await page.raw.evaluate(() => document.querySelector('#next')!.remove());
			const [box, label, x] = [await page.rect('.t-chip'), await page.rect('.t-chip-label'), await page.rect('.t-chip-x')];
			expect([box.width, box.height, x.width, box.right - x.right, x.left - label.right]).toEqual([180, 40, 32, 4, 4]);
			expect(await page.raw.locator('.t-chip-label').evaluate((one) => one.scrollWidth > one.clientWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([
		['default', 'symbol', [12, 10, 20], 38],
		['default', 'avatar', [4, 4, 32], 44],
		['small', 'symbol', [8, 6, 20], 34],
		['small', 'avatar', [0, 0, 32], 40]
	] as const)('%s has its %s where the one that filters has it', async (size, begins, place, text) => {
		const page = await removable({ size }, { props: { begins } });
		try {
			const [box, one] = [await page.rect('.t-chip'), await page.rect('.t-chip-start>:first-child')];
			expect([one.left - box.left, one.top - box.top, one.width]).toEqual(place);
			expect((await drawn(page)).text).toBe(text);
		} finally {
			await page.close();
		}
	});
});

describe('Chip with forced colors', () => {
	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit').each(['light', 'dark'] as const)('is told apart on, off and turned off, and its marks are seen, in %s', async (theme) => {
		const show = (given: object, props: Record<string, string> = {}) => open(given, { theme, props, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: theme }) });
		/** What the system paints for each of its colors. */
		const system = (page: FixturePage) =>
			page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				const found = Object.fromEntries(['Highlight', 'HighlightText', 'Canvas', 'CanvasText', 'GrayText'].map((name) => ((probe.style.color = name), [name, getComputedStyle(probe).color])));
				probe.remove();
				return found;
			});
		const look = async (page: FixturePage) => ({ ...(await page.style('.t-chip', ['backgroundColor', 'color', 'borderTopStyle'])), mark: await page.style('.t-chip-mark', ['backgroundColor', 'color']) });
		const on = await show({ pressed: true });
		try {
			const { Highlight, HighlightText } = await system(on);
			expect(await look(on)).toEqual({ backgroundColor: Highlight, color: HighlightText, borderTopStyle: 'solid', mark: { backgroundColor: HighlightText, color: Highlight } });
		} finally {
			await on.close();
		}
		const off = await show({ pressed: true, disabled: true });
		try {
			const { GrayText, Canvas } = await system(off);
			const { backgroundColor, color, mark } = await look(off);
			expect([color, mark]).toEqual([GrayText, { backgroundColor: GrayText, color: Canvas }]);
			expect(backgroundColor).not.toBe(GrayText);
		} finally {
			await off.close();
		}
		const removed = await show({}, { takes: 'yes' });
		try {
			expect((await look(removed)).borderTopStyle).toBe('solid');
			expect(await removed.style('.t-chip-mark', ['outlineStyle', 'outlineWidth'])).toEqual({ outlineStyle: 'solid', outlineWidth: '1px' });
			// The line of the system takes no room from it
			expect((await removed.rect('.t-chip')).height).toBe(40);
		} finally {
			await removed.close();
		}
	});
});

describe('Chip with a long text', () => {
	const long = 'Entregas programadas para la próxima semana en la sucursal del centro';

	it.each([[false], [true]])('cuts it with an ellipsis inside its room, with no letter over its edge, on or off: %s', async (pressed) => {
		const page = await open({ label: long, pressed }, { props: { wide: '240' } });
		try {
			await page.raw.evaluate(() => document.querySelector('#next')!.remove());
			const found = await page.raw.evaluate(() => {
				const [box, room, text] = ['.t-chip', '#box', '.t-chip-label'].map((one) => document.querySelector(one)!);
				const label = text.getBoundingClientRect();
				const { textOverflow, overflowX, whiteSpace } = getComputedStyle(text);
				return { width: box.getBoundingClientRect().width, room: room.getBoundingClientRect().width, height: box.getBoundingClientRect().height, cut: text.scrollWidth > text.clientWidth, sides: [label.left - box.getBoundingClientRect().left, box.getBoundingClientRect().right - label.right], textOverflow, overflowX, whiteSpace };
			});
			expect(found).toEqual({ width: 240, room: 240, height: 40, cut: true, sides: pressed ? [31, 9] : [20, 20], textOverflow: 'ellipsis', overflowX: 'hidden', whiteSpace: 'nowrap' });
			// A screen reader hears all of it
			expect(await page.raw.getByRole('button', { name: long }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('Chip that is off', () => {
	it('turns its symbol off with it', async () => {
		const page = await open({ disabled: true, pressed: true }, { props: { begins: 'symbol' } });
		try {
			const [chip, mark] = [await page.style('.t-chip', ['color']), await page.style('.t-chip-mark', ['backgroundColor', 'opacity'])];
			expect(mark).toEqual({ backgroundColor: chip.color, opacity: '1' });
		} finally {
			await page.close();
		}
	});

	it.each([[false], [true]])('looks turned off and does not answer, pressed or not: %s', async (pressed) => {
		const page = await open({ disabled: true, pressed });
		try {
			const look = () => page.style('.t-chip', ['backgroundColor', 'color', 'cursor', 'opacity']);
			// The same chip at half, on or not
			const [ground, letter] = pressed ? ['color-mix(in srgb,var(--accent) 12%,transparent)', 'var(--accent)'] : ['color-mix(in srgb,var(--text) 5%,transparent)', 'var(--text)'];
			const rest = { backgroundColor: await painted(page, 'backgroundColor', ground), color: await painted(page, 'color', letter), cursor: 'not-allowed', opacity: '0.5' };
			expect(await look()).toEqual(rest);
			if (pressed) expect((await page.style('.t-chip-mark', ['backgroundColor'])).backgroundColor).toBe(await painted(page, 'backgroundColor', 'var(--accent)'));
			await chip(page).hover({ force: true });
			await page.raw.mouse.down();
			await page.settled();
			expect(await look()).toEqual(rest);
			await page.raw.mouse.up();
			expect(await page.attribute('.telar', 'data-pressed')).toBe(String(pressed));
			expect(await page.raw.getByRole('button', { disabled: true }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('Chip on a phone', () => {
	it('acts with the first touch and keeps no color of the pointer after it', async () => {
		const page = await open({}, { touch: true, width: 390 });
		try {
			const rest = await page.style('.t-chip', ['backgroundColor']);
			await chip(page).tap();
			expect(await page.attribute('.telar', 'data-pressed')).toBe('true');
			await chip(page).tap();
			expect(await page.attribute('.telar', 'data-pressed')).toBe('false');
			await page.settled();
			expect(await page.style('.t-chip', ['backgroundColor'])).toEqual(rest);
		} finally {
			await page.close();
		}
	});
});
