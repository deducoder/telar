import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

// A button has four hierarchies (primary, tonal, secondary and tertiary), each one as text and as an icon:
// both forms of a hierarchy share their fill, their outline and the color of what they hold.

const HIERARCHIES = ['primary', 'tonal', 'secondary', 'tertiary'];
const STATES = ['rest', 'hover', 'pressed'];

/** What every button of the page looks like: its opacity, its fill, the color of its visible outline (none when it has none), the color of its content and its size. */
const snapshot = `(() => {
	const looks = {};
	const sizes = {};
	for (const el of document.querySelectorAll('button[id]')) {
		const s = getComputedStyle(el);
		const shows = parseFloat(s.borderTopWidth) > 0 && !/, 0\\)$|transparent/.test(s.borderTopColor) && s.borderTopColor !== s.backgroundColor;
		looks[el.id] = { opacity: s.opacity, fill: s.backgroundColor, outline: shows ? s.borderTopColor : 'none', content: s.color };
		const box = el.getBoundingClientRect();
		sizes[el.id] = [Math.round(box.width), Math.round(box.height)];
	}
	const color = (variable) => { const e = document.createElement('i'); e.style.color = 'var(' + variable + ')'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
	return { looks, sizes, colors: { text: getComputedStyle(document.querySelector('.telar')).color, raised: color('--surface-raised'), line: color('--line'), accent: color('--accent') } };
})()`;

type Look = { opacity: string; fill: string; outline: string; content: string };
type Snapshot = { looks: Record<string, Look>; sizes: Record<string, [number, number]>; colors: Record<'text' | 'raised' | 'line' | 'accent', string> };

/** The fixture is static: it is read once per theme and every test asks the same reading. */
const drawn: Partial<Record<'light' | 'dark', Snapshot>> = {};
beforeAll(async () => {
	for (const theme of ['light', 'dark'] as const) {
		const page = await openFixture('ButtonHierarchyFixture', { theme });
		try {
			drawn[theme] = await page.evaluate<Snapshot>(snapshot);
		} finally {
			await page.close();
		}
	}
}, 60000);

for (const theme of ['light', 'dark'] as const) {
	describe(`the hierarchies of a button (${theme})`, () => {
		for (const hierarchy of HIERARCHIES) {
			it(`draws the ${hierarchy} one as text and as an icon with the same fill, outline and content, at rest, hovered and pressed`, () => {
				const { looks } = drawn[theme]!;
				for (const state of STATES) expect(looks[`page-${hierarchy}-text-${state}`], state).toEqual(looks[`page-${hierarchy}-icon-${state}`]);
			});
		}

		it('draws the content of the tertiary one, as text and as an icon, in the color of the text and not the muted one', () => {
			const { looks, colors } = drawn[theme]!;
			for (const form of ['text', 'icon']) expect(looks[`page-tertiary-${form}-rest`].content, form).toBe(colors.text);
		});

		it('draws the tonal one the same on the page and inside a card, a veil and not the fill of the card', () => {
			const { looks } = drawn[theme]!;
			for (const form of ['text', 'icon']) for (const state of STATES) expect(looks[`card-tonal-${form}-${state}`], `${form} ${state}`).toEqual(looks[`page-tonal-${form}-${state}`]);
			expect(looks['page-tonal-text-rest'].fill).toMatch(/^color\(srgb [\d. ]+\/ 0\.05\)$|^rgba\(.+, 0\.05\)$/);
		});
	});

	describe(`a disabled button (${theme})`, () => {
		it('is the same button at half, in every hierarchy and form, the destructive and the danger ones too', () => {
			const { looks } = drawn[theme]!;
			const pairs = [
				...HIERARCHIES.flatMap((hierarchy) => ['text', 'icon'].map((form) => [`page-${hierarchy}-${form}-rest`, `page-${hierarchy}-${form}-off`])),
				...['destructive', 'text-danger', 'icon-danger', 'plain-danger'].map((name) => [`red-${name}-rest`, `red-${name}-off`])
			];
			for (const [on, off] of pairs) {
				expect(looks[off], off).toEqual({ ...looks[on], opacity: '0.5' });
				expect(looks[on].opacity, on).toBe('1');
			}
		});

		it('keeps the ground of the floating ones and lightens only their text or their icon', () => {
			const { looks, colors } = drawn[theme]!;
			expect(looks['float-text-off']).toMatchObject({ opacity: '1', fill: colors.raised });
			expect(looks['float-text-off'].content).not.toBe(looks['float-text-rest'].content);
			expect(looks['float-icon-rest']).toMatchObject({ opacity: '1', fill: colors.raised });
			expect(looks['float-icon-off']).toMatchObject({ opacity: '1', fill: colors.raised, content: colors.line });
		});
	});
}

describe('a button inside a menu, a floating header or a tab bar', () => {
	for (const lift of ['t-menu', 't-header--float', 't-tabbar']) {
		it(`draws the primary and the tertiary icon buttons as on the page, and the tonal ones answer the pointer and the press (${lift})`, () => {
			const { looks } = drawn.light!;
			// A menu draws every button as one of its options
			if (lift !== 't-menu') {
				expect(looks[`${lift}-primary-icon`].fill, 'primary').toBe(looks['page-primary-icon-rest'].fill);
				expect(looks[`${lift}-tertiary-icon`].fill, 'tertiary').toBe(looks['page-tertiary-icon-rest'].fill);
			}
			for (const form of ['text', 'icon']) {
				const [rest, hover, pressed] = STATES.map((state) => looks[`${lift}-tonal-${form}-${state}`].fill);
				expect(new Set([rest, hover, pressed]).size, `tonal ${form}: ${rest} ${hover} ${pressed}`).toBe(3);
			}
		});
	}
});

describe('the sizes of a button', () => {
	it('are 48 and 40: the text one starts at 48 and goes to 40 with --small, the icon one starts at 44 and goes to 48 with --large, in every hierarchy', () => {
		const { sizes } = drawn.light!;
		for (const hierarchy of HIERARCHIES) {
			expect(sizes[`page-${hierarchy}-text-rest`][1], `${hierarchy} text`).toBe(48);
			expect(sizes[`page-${hierarchy}-text-small`][1], `${hierarchy} text small`).toBe(40);
			expect(sizes[`page-${hierarchy}-icon-rest`], `${hierarchy} icon`).toEqual([44, 44]);
			expect(sizes[`page-${hierarchy}-icon-large`], `${hierarchy} icon large`).toEqual([48, 48]);
		}
	});
});
