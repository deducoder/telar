import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const SIZES = { small: 32, default: 48, large: 120 } as const;

/** How the avatar of each place is drawn, and where the name next to it starts. */
const drawn = (page: FixturePage, size: string) =>
	page.raw.evaluate((size) => {
		const places = [...document.querySelectorAll<HTMLElement>(`#${size} [data-place]`)];
		return places.map((place) => {
			const one = place.querySelector('.t-avatar')!;
			const { width, height } = one.getBoundingClientRect();
			const { display, margin, padding, fontSize, fontWeight, lineHeight, color, borderRadius } = getComputedStyle(one);
			return [place.dataset.place!, { width, height, display: display.replace('inline-', ''), margin, padding, fontSize, fontWeight, lineHeight, color, borderRadius }] as const;
		});
	}, size);

describe('Avatar next to other pieces', () => {
	it.each(Object.entries(SIZES))('is the same in every one of them, and does not shrink: %s', async (size, side) => {
		const page = await openFixture('AvatarPlacesFixture');
		try {
			const [[, alone], ...others] = await drawn(page, size);
			expect(alone).toMatchObject({ width: side, height: side });
			expect(others.length).toBeGreaterThan(10);
			for (const [place, one] of others) expect(one, place).toEqual(alone);
		} finally {
			await page.close();
		}
	});

	it.each(['small', 'default'])('is the same in every one of them when it is a group: %s', async (size) => {
		const page = await openFixture('AvatarPlacesFixture', { props: { group: 'yes' } });
		try {
			const [[, alone], ...others] = await page.raw.evaluate((size) => {
				return [...document.querySelectorAll<HTMLElement>(`#${size} [data-place]`)].map((place) => {
					const group = place.querySelector('.t-avatars')!;
					const { width, height } = group.getBoundingClientRect();
					const { display, margin, padding } = getComputedStyle(group);
					const people = [...group.children].map((one) => {
						const { fontSize, lineHeight, color, marginLeft, display } = getComputedStyle(one);
						return [one.getBoundingClientRect().width, one.getBoundingClientRect().height, fontSize, lineHeight, color, marginLeft, display, getComputedStyle(one.firstElementChild ?? one).display];
					});
					return [place.dataset.place!, { width, height, display: display.replace('inline-', ''), margin, padding, people }] as const;
				});
			}, size);
			expect(alone.people).toHaveLength(3);
			for (const [place, group] of others) expect(group, place).toEqual(alone);
		} finally {
			await page.close();
		}
	});

	it.each(['', 'yes'])('leaves what goes with it as it is without it, with a group too: "%s"', async (group) => {
		const page = await openFixture('AvatarPlacesFixture', { props: { group } });
		try {
			for (const size of ['small', 'default']) {
				const at = (place: string) => `#${size} [data-place="${place}"]`;
				// The text of an option of two lines goes over its second line, with the look of the second line
				const two = `${at('option of two lines')}>span:not([class])`;
				expect(await page.style(two, ['display', 'flexDirection'])).toEqual({ display: 'flex', flexDirection: 'column' });
				expect(await page.style(`${two}>small`, ['fontSize', 'lineHeight'])).toEqual({ fontSize: '13px', lineHeight: '18px' });
				// What ends a line keeps its size: it is not the name
				for (const [place, last] of [['line that ends', '.t-badge'], ['line with a button', '.t-tipwrap']]) expect((await page.style(`${at(place)} ${last}`, ['flexGrow'])).flexGrow, place).toBe('0');
				const [title, box] = [await page.rect(`${at('dialog title')}>h2`), await page.rect(at('dialog title'))];
				expect(title.right).toBe(box.right);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves the name its room, and a row as tall as one with a photo, or as a short one when it is small', async () => {
		const page = await openFixture('AvatarPlacesFixture');
		try {
			const height = async (size: string, place: string) => (await page.rect(`#${size} [data-place="${place}"]`)).height;
			expect(await Promise.all([height('default', 'row'), height('default', 'row of one line'), height('small', 'row'), height('small', 'row of one line')])).toEqual([72, 72, 72, 52]);
			// 12 between the photo and the name, which takes the rest of the row
			for (const place of ['row', 'row of one line']) {
				const [box, name] = [await page.rect(`#default [data-place="${place}"]`), await page.rect(`#default [data-place="${place}"]>span:not([class])`)];
				expect([name.left - box.left, box.right - name.right], place).toEqual([16 + 48 + 12, 16]);
			}
			const [line, name] = [await page.rect('#default [data-place="line"] .t-line'), await page.rect('#default [data-place="line"] .t-line>span:last-child')];
			expect(line.right - name.right).toBe(parseFloat((await page.style('#default [data-place="line"] .t-line', ['paddingRight'])).paddingRight));
		} finally {
			await page.close();
		}
	});

	it.each(['', 'yes'])('takes the touch to what it is in, over all of it: a link, a row and a card that open, with a group too: "%s"', async (group) => {
		const page = await openFixture('AvatarPlacesFixture', { props: { group } });
		try {
			const size = group ? 'default' : 'large';
			const click = async (place: string, y: number) => {
				const one = page.raw.locator(`#${size} [data-place="${place}"]`).locator(group ? '.t-avatars' : '.t-avatar').first();
				await one.scrollIntoViewIfNeeded();
				const box = (await one.boundingBox())!;
				await page.raw.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
				await page.raw.mouse.click(box.x + box.width / 2 - (group ? 4 : 0), box.y + box.height * y);
				return page.raw.evaluate(() => location.hash);
			};
			for (const y of [0.1, 0.5, 0.9]) {
				expect(await click('link', y), `link at ${y}`).toBe('#persona');
				expect(await click('card that opens', y), `card at ${y}`).toBe('#tarjeta');
				await click('row that opens', y);
			}
			expect(await page.attribute('.telar', 'data-touched')).toBe('3');
		} finally {
			await page.close();
		}
	});

	it.each(['light', 'dark'])('reads its letters at 4.5:1 or more over a filled piece, and keeps its color over the others, in %s', async (theme) => {
		const page = await openFixture('AvatarPlacesFixture', { theme: theme as 'light' | 'dark' });
		try {
			await page.settled();
			const found = await page.raw.evaluate(() => {
				const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
				const painted = (colors: string[]) => {
					for (const color of colors) {
						canvas.fillStyle = color;
						canvas.fillRect(0, 0, 1, 1);
					}
					const [red, green, blue] = [...canvas.getImageData(0, 0, 1, 1).data].map((part) => (part / 255 <= 0.04045 ? part / 255 / 12.92 : ((part / 255 + 0.055) / 1.055) ** 2.4));
					return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
				};
				const text = getComputedStyle(document.querySelector('.telar')!).color;
				return [...document.querySelectorAll<HTMLElement>('[data-fill]')].map((fill) => {
					const { color, backgroundColor } = getComputedStyle(fill.querySelector('.t-avatar')!);
					const behind = [getComputedStyle(document.querySelector('.telar')!).backgroundColor, getComputedStyle(fill).backgroundColor];
					const [circle, letters] = [painted([...behind, backgroundColor]), painted([...behind, backgroundColor, color])];
					return { name: fill.dataset.fill!, ratio: (Math.max(circle, letters) + 0.05) / (Math.min(circle, letters) + 0.05), apart: Math.abs(circle - painted(behind)) > 0.001, own: color === text, same: color === getComputedStyle(fill).color };
				});
			});
			expect(found).toHaveLength(23);
			for (const { name, ratio, apart, own, same } of found) {
				expect(ratio, name).toBeGreaterThanOrEqual(4.5);
				expect(apart, name).toBe(true);
				if (/primary|destructive|result/.test(name)) expect(same, name).toBe(true);
				else expect(own, name).toBe(true);
			}
		} finally {
			await page.close();
		}
	});
});
