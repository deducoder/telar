import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const KINDS = ['on', 'off', 'avatar', 'removed', 'person'];

/** How each part of a chip is drawn in each place: its size, where it is in the chip and its look. */
const drawn = (page: FixturePage, kind: string) =>
	page.raw.evaluate((kind) => {
		const round = (value: number) => Math.round(value * 10) / 10;
		return [...document.querySelectorAll<HTMLElement>(`#${kind} [data-place]`)].map((place) => {
			const chip = place.querySelector<HTMLElement>('.t-chip')!;
			const box = chip.getBoundingClientRect();
			const parts = [chip, ...chip.querySelectorAll<HTMLElement>(':not(path)')].map((one) => {
				const { left, top, width, height } = one.getBoundingClientRect();
				const { display, margin, padding, fontSize, fontWeight, lineHeight, color, backgroundColor, borderRadius, textAlign, opacity, letterSpacing } = getComputedStyle(one);
				return { part: one.getAttribute('class') ?? one.tagName, at: [left - box.left, top - box.top, width, height].map(round), display: display.replace('inline-', ''), margin, padding, fontSize, fontWeight, lineHeight, color, backgroundColor, borderRadius, textAlign, opacity, letterSpacing };
			});
			return [place.dataset.place!, parts] as const;
		});
	}, kind);

/** How the group itself is arranged in each place, whatever its size. */
const arranged = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('[data-place]')].flatMap((place) =>
			[...place.querySelectorAll('.t-chips')].map((one) => {
				const { display, flexDirection, flexWrap, gap, padding, margin, minHeight, backgroundImage, alignItems } = getComputedStyle(one);
				return [place.dataset.place!, { display, flexDirection, flexWrap, gap, padding, margin, minHeight: parseFloat(minHeight) || 0, backgroundImage, alignItems }] as const;
			})
		)
	);

describe('Chip inside other pieces', () => {
	it.each([['default', ''], ['small', ''], ['default', 'yes']])('is the same in every one of them, whole: %s, in a group "%s"', async (size, group) => {
		const page = await openFixture('ChipPlacesFixture', { props: { size, group } });
		try {
			await page.settled();
			for (const kind of KINDS) {
				const [[, alone], ...others] = await drawn(page, kind);
				expect(others.length).toBeGreaterThan(20);
				for (const [place, parts] of others) expect(parts, `${kind} in ${place}`).toEqual(alone);
			}
			if (group) {
				const [[, alone], ...others] = await arranged(page);
				for (const [place, one] of others) expect(one, place).toEqual(alone);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['', 'yes'])('answers over a row and a card that open, and the rest of the one that is removed opens them, in a group "%s"', async (group) => {
		const page = await openFixture('ChipPlacesFixture', { props: { group } });
		try {
			const press = async (kind: string, place: string, part: string) => {
				const one = page.raw.locator(`#${kind} [data-place="${place}"] ${part}`);
				await one.scrollIntoViewIfNeeded();
				const box = (await one.boundingBox())!;
				await page.raw.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
				await page.raw.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
				return page.raw.evaluate(() => {
					const { removed, opened, turned } = document.querySelector<HTMLElement>('.telar')!.dataset;
					return { removed, opened, turned, hash: location.hash };
				});
			};
			expect(await press('removed', 'row that opens', '.t-chip-x')).toEqual({ removed: '1', opened: '0', turned: '0', hash: '' });
			expect(await press('off', 'row that opens', '.t-chip')).toEqual({ removed: '1', opened: '0', turned: '1', hash: '' });
			expect(await press('off', 'row that opens after it', '.t-chip')).toEqual({ removed: '1', opened: '0', turned: '2', hash: '' });
			expect(await press('removed', 'card that opens', '.t-chip-x')).toEqual({ removed: '2', opened: '0', turned: '2', hash: '' });
			expect(await press('off', 'card that opens', '.t-chip')).toEqual({ removed: '2', opened: '0', turned: '3', hash: '' });
			expect(await press('removed', 'row that opens', '.t-chip-label')).toEqual({ removed: '2', opened: '1', turned: '3', hash: '' });
			expect(await press('removed', 'card that opens', '.t-chip-label')).toEqual({ removed: '2', opened: '1', turned: '3', hash: '#tarjeta' });
			// Only the X, over the option it is in too: nothing is chosen
			expect(await press('removed', 'option', '.t-chip-x')).toMatchObject({ removed: '3' });
			expect(await page.raw.locator('#removed [data-place="option"] input').isChecked()).toBe(false);
		} finally {
			await page.close();
		}
	});
});
