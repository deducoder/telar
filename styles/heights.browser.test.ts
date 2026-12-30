import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true } as const;
/** A tablet, or a computer that is touched. */
const WIDE_TOUCH = { width: 1280, height: 800, touch: true } as const;
const COMPUTER = { width: 1280, height: 800 } as const;
type Opened = Awaited<ReturnType<typeof openFixture>>;
type Screen = { width: number; height: number; touch?: boolean };

const open = (screen: Screen, small = false) => openFixture('HeightsFixture', { ...screen, props: { small: String(small) } });

const FIELDS = ['text', 'money', 'units', 'icon', 'password', 'action', 'select', 'select with an icon', 'autocomplete', 'date', 'time', 'amount', 'range of dates', 'range of times', 'range of money'];

/** The box a person writes in, or opens, of each field, a range with its two. */
const boxes = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		Object.fromEntries(
			all.map((one) => {
				const drawn = [...one.querySelectorAll<HTMLElement>('.t-stepper--field, .t-input:not(.t-picker-native)')].filter((box) => box.getBoundingClientRect().width > 1);
				return [one.getAttribute('data-field')!, [...new Set(drawn.map((box) => box.getBoundingClientRect().height))]];
			})
		)
	);

/** The letter of what is written in each field. */
const letters = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		Object.fromEntries(all.map((one) => [one.getAttribute('data-field')!, [...new Set([...one.querySelectorAll<HTMLElement>('input, select, .t-input')].filter((box) => box.getBoundingClientRect().width > 1).map((box) => getComputedStyle(box).fontSize))]]))
	);

const same = (value: unknown) => Object.fromEntries(FIELDS.map((name) => [name, [value]]));

const size = async (page: Opened, name: string) => {
	const { width, height } = await page.rect(`[data-name="${name}"]`);
	return name.includes('icon') ? [width, height] : height;
};

describe('on a phone', () => {
	it('every field and the button with text are 48', async () => {
		const page = await open(PHONE);
		try {
			expect(await boxes(page)).toEqual(same(48));
			for (const name of ['button', 'tonal']) expect(await size(page, name), name).toBe(48);
		} finally {
			await page.close();
		}
	});

	it('the icon button beside a field or a button can be 48, as them', async () => {
		const page = await open(PHONE);
		try {
			expect(await size(page, 'large icon')).toEqual([48, 48]);
			expect((await boxes(page)).text).toEqual([48]);
		} finally {
			await page.close();
		}
	});

	it.each(['header', 'pill'])('the icon button of a bar is 44 (%s)', async (bar) => {
		const page = await open(PHONE);
		try {
			const { width, height } = await page.rect(`[data-bar="${bar}"]`);
			expect([width, height]).toEqual([44, 44]);
		} finally {
			await page.close();
		}
	});

	it('the small buttons, with text or with an icon, are 40', async () => {
		const page = await open(PHONE, true);
		try {
			for (const name of ['button', 'tonal']) expect(await size(page, name), name).toBe(40);
			for (const name of ['icon', 'second icon']) expect(await size(page, name), name).toEqual([40, 40]);
		} finally {
			await page.close();
		}
	});

	it('what is written in a field is 16, so the screen does not come closer', async () => {
		const page = await open(PHONE);
		try {
			expect(await letters(page)).toEqual(same('16px'));
		} finally {
			await page.close();
		}
	});
});

/** How far each button, icon and text inside a field is from its middle, and whether it stays inside. */
const inside = (page: Opened) =>
	page.raw.locator('[data-field]').evaluateAll((all) =>
		all.flatMap((one) =>
			[...one.querySelectorAll<HTMLElement>('.t-affix, .t-stepper--field, .t-select')].flatMap((whole) => {
				const box = (whole.matches('.t-stepper--field') ? whole : [...whole.querySelectorAll<HTMLElement>('.t-input')].find((input) => input.getBoundingClientRect().width > 1)!).getBoundingClientRect();
				return [...whole.querySelectorAll<HTMLElement | SVGElement>(':scope > button, :scope > .t-ico, :scope > .pre, :scope > .suf, :scope > select > button > span')]
					.map((part) => ({ part, at: part.getBoundingClientRect() }))
					.filter(({ at }) => at.width > 0)
					.map(({ part, at }) => ({
						name: `${one.getAttribute('data-field')} ${part.getAttribute('class') ?? part.tagName}`,
						off: Math.abs((at.top + at.bottom) / 2 - (box.top + box.bottom) / 2),
						whole: at.top >= box.top && at.bottom <= box.bottom && at.left >= box.left && at.right <= box.right
					}));
			})
		)
	);

describe('what goes inside a field', () => {
	it.each([[PHONE, 44], [COMPUTER, 40], [COMPUTER, 32]] as const)('and inside a loose select stays in the middle too (%o, %i)', async (screen, tall) => {
		const page = await open(screen, tall === 32);
		try {
			const found = await page.raw.locator('[data-loose] .t-select').evaluate((one) => {
				const middle = (node: Element) => (node.getBoundingClientRect().top + node.getBoundingClientRect().bottom) / 2;
				const box = one.querySelector('select')!;
				return { tall: box.getBoundingClientRect().height, off: [...one.querySelectorAll('.t-ico:not(option *), select > button > span')].map((part) => Math.abs(middle(part) - middle(box))) };
			});
			expect(found.tall).toBe(tall);
			expect(found.off.length).toBeGreaterThanOrEqual(3);
			expect(Math.max(...found.off)).toBeLessThanOrEqual(0.5);
		} finally {
			await page.close();
		}
	});

	it.each([
		['a phone', PHONE, false],
		['a wide screen that is touched', WIDE_TOUCH, false],
		['a computer', COMPUTER, false],
		['a computer, in the small size', COMPUTER, true]
	] as const)('fits whole and stays in the middle of its height on %s', async (_, screen, small) => {
		const page = await open(screen, small);
		try {
			const parts = await inside(page);
			expect(parts.length).toBeGreaterThan(15);
			expect(parts.filter(({ off, whole }) => off > 0.5 || !whole)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('on a computer with a mouse', () => {
	it('every field and the button, with text or with an icon, are 40, with the letter of 15', async () => {
		const page = await open(COMPUTER);
		try {
			expect(await boxes(page)).toEqual(same(40));
			expect(await letters(page)).toEqual(same('15px'));
			for (const name of ['button', 'tonal']) {
				expect(await size(page, name), name).toBe(40);
				expect(await page.style(`[data-name="${name}"]`, ['fontSize', 'lineHeight', 'paddingLeft']), name).toEqual({ fontSize: '15px', lineHeight: '22px', paddingLeft: '18px' });
			}
			for (const name of ['icon', 'large icon']) expect(await size(page, name), name).toEqual([40, 40]);
		} finally {
			await page.close();
		}
	});

	it('the small button is 32, with text, in the letter of 14, or with an icon', async () => {
		const page = await open(COMPUTER, true);
		try {
			for (const name of ['button', 'tonal']) {
				expect(await size(page, name), name).toBe(32);
				expect(await page.style(`[data-name="${name}"]`, ['fontSize', 'lineHeight', 'paddingLeft']), name).toEqual({ fontSize: '14px', lineHeight: '20px', paddingLeft: '14px' });
			}
			expect(await size(page, 'icon')).toEqual([32, 32]);
		} finally {
			await page.close();
		}
	});
});

describe('the small field', () => {
	it('is 32 on a computer with a mouse, with the letter of 14', async () => {
		const page = await open(COMPUTER, true);
		try {
			expect(await boxes(page)).toEqual(same(32));
			expect(await letters(page)).toEqual(same('14px'));
		} finally {
			await page.close();
		}
	});

	it.each([['a phone', PHONE], ['a wide screen that is touched', WIDE_TOUCH]] as const)('is a field like any other on %s: 48, with the letter of 16', async (_, screen) => {
		const page = await open(screen, true);
		try {
			expect(await boxes(page)).toEqual(same(48));
			expect(await letters(page)).toEqual(same('16px'));
		} finally {
			await page.close();
		}
	});
});

describe('on a wide screen that is touched', () => {
	it('all of them keep the sizes of a phone', async () => {
		const [wide, phone] = [await open(WIDE_TOUCH), await open(PHONE)];
		try {
			expect(await boxes(wide)).toEqual(same(48));
			expect(await letters(wide)).toEqual(same('16px'));
			for (const name of ['button', 'icon', 'large icon']) expect(await size(wide, name), name).toEqual(await size(phone, name));
		} finally {
			await wide.close();
			await phone.close();
		}
	});

	it('also in a window under 1024 with a mouse', async () => {
		const page = await open({ width: 1023, height: 800 });
		try {
			expect(await boxes(page)).toEqual(same(48));
		} finally {
			await page.close();
		}
	});
});

/** What answers in each point: the name of the button, or nothing. */
const at = (page: Opened, points: [number, number][]) => page.raw.evaluate((all) => all.map(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-name]')?.getAttribute('data-name') ?? null), points);

describe('a small piece is touched in 44', () => {
	const past = 2;

	it.each([
		['a phone', PHONE],
		['a wide screen that is touched', WIDE_TOUCH]
	] as const)('on %s it answers past its edge, and never over the one beside it or under it', async (_, screen) => {
		const page = await open(screen, true);
		try {
			for (const [first, second, across] of [['icon', 'second icon', true], ['above', 'below', false]] as const) {
				await page.raw.locator(`[data-name="${second}"]`).evaluate((one) => one.scrollIntoView({ block: 'center' }));
				const [a, b] = [await page.rect(`[data-name="${first}"]`), await page.rect(`[data-name="${second}"]`)];
				const middle = across ? a.top + a.height / 2 : a.left + a.width / 2;
				const point = (along: number): [number, number] => (across ? [along, middle] : [middle, along]);
				const [start, end, next, last] = across ? [a.left, a.right, b.left, b.right] : [a.top, a.bottom, b.top, b.bottom];
				expect(next - end, first).toBe(8);
				// Out of the pair, all of its 44; what each one shows is its own up to its edge
				expect(await at(page, [start - past + 1, last + past - 1, end - 0.5, next + 0.5].map(point)), first).toEqual([first, second, first, second]);
				// In what is between them one of the two answers, or nothing: never another
				for (const one of await at(page, [end + 1, end + 4, next - 1].map(point))) expect([first, second, null], first).toContain(one);
			}
			await page.raw.locator('[data-name="button"]').evaluate((one) => one.scrollIntoView({ block: 'center' }));
			const text = await page.rect('[data-name="button"]');
			expect(await at(page, [[text.left + 20, text.top - past + 0.5], [text.left + 20, text.bottom + past - 0.5], [text.right + 1, text.top + 10]])).toEqual(['button', 'button', null]);
		} finally {
			await page.close();
		}
	});
});

describe('what shares a row with a field on a computer', () => {
	const rows = (page: Opened) => page.raw.locator('[data-row]').evaluateAll((all) => Object.fromEntries(all.map((one) => [one.getAttribute('data-row')!, (one.querySelector('select, .t-stepper') ?? one).getBoundingClientRect().height])));

	it('is 40, as the field, and on a phone stays as it was', async () => {
		const [computer, phone] = [await open(COMPUTER), await open(PHONE)];
		try {
			expect(await rows(computer)).toEqual({ segments: 40, compact: 40, stepper: 40, search: 40 });
			expect(await computer.style('[data-row="stepper"] output', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '15px', lineHeight: '22px' });
			expect(await rows(phone)).toEqual({ segments: 48, compact: 44, stepper: 44, search: 44 });
		} finally {
			await computer.close();
			await phone.close();
		}
	});
});

/** In each piece that holds fields or buttons, what goes out of it, is cut or goes over another. */
const wrong = (page: Opened) =>
	page.raw.locator('[data-holder]').evaluateAll((holders) =>
		holders.flatMap((holder) => {
			const own = holder.getAttribute('data-holder')!;
			const box = holder.getBoundingClientRect();
			const seen = [...holder.querySelectorAll<HTMLElement>('button, .t-input, .t-stepper, .t-select, .t-label, .t-help, h2, h3')].filter((one) => one.getBoundingClientRect().width > 1 && one.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !one.matches('[inert]') && !one.closest('.t-menu-wrap'));
			const name = (one: Element) => `${one.className} ${one.getAttribute('aria-label') ?? ''}`.trim();
			const found = seen.flatMap((one, at) => {
				const a = one.getBoundingClientRect();
				const out = a.left < box.left - 0.5 || a.right > box.right + 0.5 || a.top < box.top - 0.5 || a.bottom > box.bottom + 0.5;
				// Its text, and not its scroll, which counts the room where it is touched
				const text = document.createRange();
				text.selectNodeContents(one);
				const written = text.getBoundingClientRect();
				const cut = one.matches('.t-btn') && (written.left < a.left || written.right > a.right || written.top < a.top || written.bottom > a.bottom);
				const over = seen.slice(at + 1).filter((other) => {
					if (one.contains(other) || other.contains(one) || (one.closest('.t-affix, .t-select, .t-stepper') ?? one) === other.closest('.t-affix, .t-select, .t-stepper')) return false;
					const b = other.getBoundingClientRect();
					return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5;
				});
				return [out && `${own}: ${name(one)} goes out`, cut && `${own}: ${name(one)} is cut`, ...over.map((other) => `${own}: ${name(one)} over ${name(other)}`)];
			});
			return found.filter(Boolean);
		})
	);

describe('the pieces that hold fields and buttons', () => {
	it.each([
		['320', { width: 320, height: 700, touch: true }, false],
		['390', PHONE, false],
		['390, asked for in small', PHONE, true],
		['1280 with a finger', WIDE_TOUCH, false],
		['1280 with a mouse', COMPUTER, false],
		['1280 with a mouse, in small', COMPUTER, true]
	] as const)('cut nothing and put nothing over another at %s', async (_, screen, small) => {
		const page = await openFixture('HeightsHoldersFixture', { ...screen, props: { small: String(small) } });
		try {
			expect(await page.raw.locator('[data-holder] :is(button, .t-input)').count()).toBeGreaterThan(40);
			expect(await wrong(page)).toEqual([]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
			// It does see what is wrong
			await page.raw.addStyleTag({ content: '.t-stepper--field{margin-top:-40px}' });
			expect((await wrong(page)).length).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});
});
