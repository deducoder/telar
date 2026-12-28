import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const open = (given: object, options: OpenOptions = {}) => openFixture('ChipFixture', { ...options, props: { given: JSON.stringify(given), ...options.props } });
const chip = (page: FixturePage) => page.raw.locator('.t-chip');
const widths = [['a phone', 390], ['a computer', 1280]] as const;

/** Where the text of the chip starts, as it is drawn, and what surrounds it. */
const drawn = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const round = (value: number) => Math.round(value * 100) / 100;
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
				probe.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px';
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
			expect(await page.style('.t-avatar', ['width', 'fontSize'])).toEqual({ width: '32px', fontSize: '12px' });
			expect((await page.raw.locator('#box').ariaSnapshot()).split('\n')[0]).toBe('- button "Ana Ruiz"');
		} finally {
			await page.close();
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
			const look = () => page.style('.t-chip', ['backgroundColor', 'color', 'cursor']);
			const muted = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--text-muted)';
				const { color } = getComputedStyle(probe);
				probe.remove();
				return color;
			});
			const rest = { backgroundColor: 'rgba(0, 0, 0, 0)', color: muted, cursor: 'not-allowed' };
			expect(await look()).toEqual(rest);
			if (pressed) expect((await page.style('.t-chip-mark', ['backgroundColor'])).backgroundColor).toBe(muted);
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
