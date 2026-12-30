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

const FIELDS = ['text', 'money', 'units', 'icon', 'password', 'action', 'select', 'autocomplete', 'date', 'time', 'amount', 'range of dates', 'range of times', 'range of money'];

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
				return [...whole.querySelectorAll<HTMLElement | SVGElement>(':scope > button, :scope > .t-ico, :scope > .pre, :scope > .suf')]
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
