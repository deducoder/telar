import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type Frame = { room: number; opacity: number; down: number };

const height = async (page: Page, selector: string) => (await page.rect(selector)).height;
const lines = (page: Page) => page.raw.locator('#group > .t-line').evaluateAll((rows) => rows.map((row) => getComputedStyle(row).backgroundImage !== 'none'));

/** Chooses an option and reads the fields of `watched` through the transitions it starts, 16 ms of their time at once, so a slow machine reads the same. */
const frames = (page: Page, option: string, watched: string) =>
	page.raw.evaluate(
		async ([option, watched]) => {
			const room = document.querySelector(watched)!;
			const fields = room.firstElementChild!;
			const read = () => {
				const { opacity, translate, visibility } = getComputedStyle(fields);
				return { room: room.getBoundingClientRect().height, opacity: visibility === 'hidden' ? 0 : Number(opacity), down: parseFloat(translate.split(' ')[1]) || 0 };
			};
			document.querySelector<HTMLElement>(option)!.click();
			// Before any frame: on a slow page the next one may come with everything over
			await Promise.resolve();
			const moving = document.querySelector('.telar')!.getAnimations({ subtree: true });
			moving.forEach((one) => one.pause());
			const end = Math.max(0, ...moving.map((one) => Number(one.effect!.getComputedTiming().endTime)));
			const seen: Frame[] = [];
			for (let at = 0; at < end; at += 16) {
				moving.forEach((one) => (one.currentTime = at));
				seen.push(read());
			}
			moving.forEach((one) => one.finish());
			await new Promise((resolve) => requestAnimationFrame(resolve));
			return [...seen, read()];
		},
		[option, watched]
	) as Promise<Frame[]>;

describe('the fields an option opens inside its group', () => {
	it('go under its row, lined up with its text, with no mark around them, and measure nothing while closed', async () => {
		const page = await openFixture('LineFieldsFixture');
		try {
			const [group, row, number, next] = [await page.rect('#group'), await page.rect('#card'), await page.rect('#number'), await page.rect('#transfer')];
			expect([number.top - row.bottom, next.top - number.bottom, number.left - group.left, group.right - number.right]).toEqual([4, 16, 16, 16]);
			expect((await page.style('#group', ['boxShadow'])).boxShadow).toBe('none');
			expect(await height(page, '#transfer-fields')).toBe(0);
			expect((await page.style('#transfer-fields', ['visibility'])).visibility).toBe('hidden');
		} finally {
			await page.close();
		}
	});

	it('stretch their row and then come down 8 while they appear', async () => {
		const page = await openFixture('LineFieldsFixture');
		try {
			const seen = await frames(page, '#transfer', '#transfer-fields');
			const open = seen.at(-1)!;
			expect(open).toMatchObject({ opacity: 1, down: 0 });
			expect(open.room).toBeGreaterThan(80);
			expect(seen[0]).toEqual({ room: 0, opacity: 0, down: -8 });
			expect(seen.some((one) => one.room > 8 && one.room < open.room - 8)).toBe(true);
			// The room is already growing when nothing is seen yet
			expect(seen.some((one) => one.room > 0 && one.opacity === 0)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('go first when another option is chosen, and then their room closes without a jump', async () => {
		const page = await openFixture('LineFieldsFixture');
		try {
			const open = await height(page, '#card-fields');
			const seen = await frames(page, '#cash', '#card-fields');
			expect(seen.some((one) => one.opacity > 0 && one.opacity < 1)).toBe(true);
			for (const one of seen) if (one.opacity > 0) expect(one.room).toBeCloseTo(open, 0);
			expect(seen.some((one) => one.room > 8 && one.room < open - 8)).toBe(true);
			expect(seen.at(-1)).toMatchObject({ room: 0, opacity: 0 });
			for (let at = 1; at < seen.length; at++) expect(seen[at - 1].room - seen[at].room).toBeLessThan(open / 2);
		} finally {
			await page.close();
		}
	});

	it('take the same times as the ones of a card that opens them', async () => {
		const [line, card] = [await openFixture('LineFieldsFixture'), await openFixture('OpensFixture')];
		try {
			await card.raw.click('#card .t-choice');
			const times = (page: Page, room: string) =>
				page.raw.evaluate((room) => [room, `${room} > fieldset`].map((selector) => {
					const { transitionProperty, transitionDuration, transitionDelay, transitionTimingFunction } = getComputedStyle(document.querySelector(selector)!);
					return [transitionProperty, transitionDuration, transitionDelay, transitionTimingFunction];
				}), room);
			expect(await times(line, '#card-fields')).toEqual(await times(card, '#card .t-opens-fields'));
			expect(await times(line, '#transfer-fields')).toEqual(await times(card, '#transfer .t-opens-fields'));
		} finally {
			await line.close();
			await card.close();
		}
	});

	it('with less motion only fade, in 120 ms, and their room changes at once', async () => {
		const page = await openFixture('LineFieldsFixture', { reducedMotion: true });
		try {
			const read = (room: string) =>
				page.raw.evaluate((room) => {
					const [own, fields] = [getComputedStyle(document.querySelector(room)!), getComputedStyle(document.querySelector(`${room} > fieldset`)!)];
					return { rows: own.transitionProperty.includes('grid') && own.transitionDuration !== '0s', translate: fields.translate, property: fields.transitionProperty, duration: fields.transitionDuration };
				}, room);
			for (const room of ['#card-fields', '#transfer-fields']) expect(await read(room)).toEqual({ rows: false, translate: 'none', property: 'opacity', duration: '0.12s' });
		} finally {
			await page.close();
		}
	});

	it('keep the line between rows, which hides next to a touched row, also with closed fields between them', async () => {
		const page = await openFixture('LineFieldsFixture');
		try {
			expect(await lines(page)).toEqual([false, true, true]);
			await page.raw.hover('#transfer');
			expect(await lines(page)).toEqual([false, false, false]);
			// With its fields open, the next row is not next to it
			await page.raw.hover('#card');
			expect(await lines(page)).toEqual([false, true, true]);
		} finally {
			await page.close();
		}
	});
});
