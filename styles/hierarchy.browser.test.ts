import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

// A button has four hierarchies (primary, tonal, secondary and tertiary), each one as text and as an icon:
// both forms of a hierarchy share their fill, their outline and the color of what they hold.

/** What a button looks like: its fill, the color of its visible outline (none when it has none) and the color of its content. */
const looks = `(() => {
	const out = {};
	for (const el of document.querySelectorAll('button[id]')) {
		const s = getComputedStyle(el);
		const width = parseFloat(s.borderTopWidth);
		const shows = width > 0 && !/, 0\\)$|transparent/.test(s.borderTopColor) && s.borderTopColor !== s.backgroundColor;
		out[el.id] = { fill: s.backgroundColor, outline: shows ? s.borderTopColor : 'none', content: s.color };
	}
	return out;
})()`;

type Look = { fill: string; outline: string; content: string };

/** The hierarchies built so far; each commit adds its own. */
const BUILT = ['primary', 'tonal', 'secondary', 'tertiary'];

for (const theme of ['light', 'dark'] as const) {
	describe(`the hierarchies of a button (${theme})`, () => {
		for (const hierarchy of BUILT) {
			it(`draws the ${hierarchy} one as text and as an icon with the same fill, outline and content, at rest, hovered and pressed`, async () => {
				const page = await openFixture('ButtonHierarchyFixture', { theme });
				try {
					const drawn = await page.evaluate<Record<string, Look>>(looks);
					for (const state of ['rest', 'hover', 'pressed']) expect(drawn[`page-${hierarchy}-text-${state}`], state).toEqual(drawn[`page-${hierarchy}-icon-${state}`]);
				} finally {
					await page.close();
				}
			});
		}

		it('draws the content of the tertiary one, as text and as an icon, in the color of the text and not the muted one', async () => {
			const page = await openFixture('ButtonHierarchyFixture', { theme });
			try {
				const drawn = await page.evaluate<Record<string, Look>>(looks);
				const text = await page.evaluate<string>(`getComputedStyle(document.querySelector('.telar')).color`);
				for (const form of ['text', 'icon']) expect(drawn[`page-tertiary-${form}-rest`].content, form).toBe(text);
			} finally {
				await page.close();
			}
		});

		it('draws the tonal one the same on the page and inside a card, a veil and not the fill of the card', async () => {
			const page = await openFixture('ButtonHierarchyFixture', { theme });
			try {
				const drawn = await page.evaluate<Record<string, Look>>(looks);
				for (const form of ['text', 'icon']) for (const state of ['rest', 'hover', 'pressed']) expect(drawn[`card-tonal-${form}-${state}`], `${form} ${state}`).toEqual(drawn[`page-tonal-${form}-${state}`]);
				expect(drawn['page-tonal-text-rest'].fill).toMatch(/^color\(srgb [\d. ]+\/ 0\.05\)$|^rgba\(.+, 0\.05\)$/);
			} finally {
				await page.close();
			}
		});
	});
}

describe('the sizes of a button', () => {
	it('are 56 and 44: the text one starts at 56 and goes to 44 with --small, the icon one starts at 44 and goes to 56 with --large, in every hierarchy', async () => {
		const page = await openFixture('ButtonHierarchyFixture');
		try {
			const height = (id: string) => page.evaluate<number>(`Math.round(document.getElementById('${id}').getBoundingClientRect().height)`);
			const width = (id: string) => page.evaluate<number>(`Math.round(document.getElementById('${id}').getBoundingClientRect().width)`);
			for (const hierarchy of ['primary', 'tonal', 'secondary', 'tertiary']) {
				expect(await height(`page-${hierarchy}-text-rest`), `${hierarchy} text`).toBe(56);
				expect(await height(`page-${hierarchy}-text-small`), `${hierarchy} text small`).toBe(44);
				expect([await width(`page-${hierarchy}-icon-rest`), await height(`page-${hierarchy}-icon-rest`)], `${hierarchy} icon`).toEqual([44, 44]);
				expect([await width(`page-${hierarchy}-icon-large`), await height(`page-${hierarchy}-icon-large`)], `${hierarchy} icon large`).toEqual([56, 56]);
			}
		} finally {
			await page.close();
		}
	});
});
