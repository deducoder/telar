import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type Size = { width: number; height: number };

async function opened(fixture: string, opener: string, size: Size, props: Record<string, string>): Promise<Page> {
	const page = await openFixture(fixture, { ...size, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.focus(opener);
	await page.raw.keyboard.press('Enter');
	await page.raw.locator('.t-dialog').waitFor();
	await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
	return page;
}
/** The dialog in the window: 24 or more from its four sides, with nothing in it wider than it. */
const inside = (page: Page) =>
	page.evaluate(() => {
		const dialog = document.querySelector('.t-dialog')!;
		const box = dialog.getBoundingClientRect();
		return { inWindow: box.left >= 24 && box.top >= 23.5 && box.right <= innerWidth - 24 && box.bottom <= innerHeight - 23.5, sideways: dialog.scrollWidth > dialog.clientWidth };
	});
/** Whether what is there is seen whole in the dialog, and a tap on it reaches it. */
const seen = (page: Page, query: string) =>
	page.raw.locator(query).evaluate((one) => {
		const [box, dialog] = [one.getBoundingClientRect(), one.closest('.t-dialog')!.getBoundingClientRect()];
		return box.top >= dialog.top && box.bottom <= dialog.bottom && one.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
	});

// A zoom of 400 % on a screen of 1280 × 1024, and a phone on its side
const LOW: [string, Size][] = [
	['320 × 256', { width: 320, height: 256 }],
	['640 × 320', { width: 640, height: 320 }]
];

describe.each(LOW)('a Dialog in a window of %s', (_, size) => {
	it('scrolls whole, with its head and its foot, and all of it is read and used', async () => {
		const page = await opened('DialogTaskFixture', '#open', size, { foot: 'three', lines: '10' });
		try {
			expect(await inside(page)).toEqual({ inWindow: true, sideways: false });
			expect(await page.raw.locator('.t-dialog-body').evaluate((body) => body.scrollHeight - body.clientHeight)).toBe(0);
			for (const query of ['.t-dialog h2', '#text', '#name', '#note', '.t-dialog-body>p:last-child', '#foot button:nth-child(1)', '#foot button:nth-child(2)', '#foot button:nth-child(3)']) {
				await page.raw.locator(query).evaluate((one) => one.scrollIntoView({ block: 'nearest' }));
				expect(await seen(page, query), query).toBe(true);
			}
			// To its end: the last button at 24 from the bottom edge
			await page.raw.evaluate(() => (document.querySelector('.t-dialog')!.scrollTop = 1e6));
			const [dialog, foot] = [await page.rect('.t-dialog'), await page.rect('#foot')];
			expect(Math.round(dialog.bottom - foot.bottom)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it('shows what the keyboard reaches in it', async () => {
		const page = await opened('DialogTaskFixture', '#open', size, { foot: 'three', lines: '10' });
		try {
			for (let stop = 0; stop < 6; stop++) {
				// Safari scrolls to it a frame after it takes the focus
				await expect
					.poll(
						() =>
							page.raw.evaluate(() => {
								const [now, dialog] = [document.activeElement!.getBoundingClientRect(), document.querySelector('.t-dialog')!.getBoundingClientRect()];
								// A browser leaves where it is a tall field that already shows where the person writes
								return Math.min(now.bottom, dialog.bottom) - Math.max(now.top, dialog.top) >= Math.min(now.height, 48);
							}),
						{ message: `stop ${stop}` }
					)
					.toBe(true);
				await page.raw.keyboard.press('Tab');
			}
		} finally {
			await page.close();
		}
	});

	it('shows a field that is wrong when it is sent', async () => {
		const page = await opened('DialogTaskFixture', '#open', size, { ends: 'onsubmit', lines: '30' });
		try {
			await page.raw.fill('#name', '');
			await page.raw.click('#foot button[type="submit"]');
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe('name');
			await expect.poll(() => seen(page, '#name')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([['a control in its head', { head: 'yes' }], ['no control', {}]])('is read to its end with the keyboard, with only text and %s', async (_, props) => {
		const page = await opened('DialogReachFixture', '#open', size, { field: 'none', lines: '30', ...props } as Record<string, string>);
		try {
			const left = () => page.raw.locator('.t-dialog').evaluate((dialog) => Math.round(dialog.scrollHeight - dialog.clientHeight - dialog.scrollTop));
			expect(await left()).toBeGreaterThan(300);
			await expect
				.poll(async () => {
					await page.raw.keyboard.press('PageDown');
					return left();
				})
				.toBeLessThanOrEqual(1);
			expect(await seen(page, '.t-dialog-body p:last-child')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('asks a question whole: its answers are in the window', async () => {
		const page = await opened('DialogAskFixture', '#ask', size, { long: 'yes' });
		try {
			expect(await inside(page)).toEqual({ inWindow: true, sideways: false });
			for (const query of ['.t-dialog h4', '.t-dialog .t-btn--secondary', '.t-dialog .t-btn--primary']) {
				await page.raw.locator(query).evaluate((one) => one.scrollIntoView({ block: 'nearest' }));
				expect(await seen(page, query), query).toBe(true);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a Dialog in a window with room', () => {
	it.each([[320, 568], [1280, 480], [1280, 800]])('keeps its head and its foot in sight and scrolls only its content (%i × %i)', async (width, height) => {
		const page = await opened('DialogTaskFixture', '#open', { width, height }, { lines: '60' });
		try {
			const places = async () => [(await page.rect('.t-dialog h2')).top, (await page.rect('#foot')).top];
			const before = await places();
			const scrolled = await page.raw.evaluate(() => ['.t-dialog', '.t-dialog-body'].map((one) => { const box = document.querySelector(one)!; box.scrollTop = 200; return box.scrollTop; }));
			expect(scrolled).toEqual([0, 200]);
			expect(await places()).toEqual(before);
			expect([await seen(page, '.t-dialog h2'), await seen(page, '#foot button')]).toEqual([true, true]);
		} finally {
			await page.close();
		}
	});
});

describe('where a Dialog opens', () => {
	const at = (page: Page) => page.raw.evaluate(() => [...document.querySelectorAll('.t-dialog,.t-dialog-body')].map((one) => one.scrollTop));

	it.each([['', '.t-btn--primary'], ['yes', '.t-btn--secondary']])('is the start of a question, with the focus in an answer that is out of sight (destructive: %s)', async (destructive, first) => {
		const page = await opened('DialogAskFixture', '#ask', { width: 320, height: 256 }, { long: 'answers', destructive });
		try {
			await expect.poll(() => page.raw.locator(first).evaluate((one) => one === document.activeElement)).toBe(true);
			// Safari scrolls to what takes the focus a frame later
			await page.raw.waitForTimeout(100);
			expect(await at(page)).toEqual([0, 0]);
			expect(await seen(page, '.t-dialog h4')).toBe(true);
			expect(await seen(page, first)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.each([[320, 256], [390, 445]])('is the field it starts on, that would be out of sight (%i × %i)', async (width, height) => {
		const page = await opened('DialogTaskFixture', '#open', { width, height }, { initial: 'yes', pickers: 'first' });
		try {
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.id)).toBe('note');
			await expect.poll(() => at(page).then((all) => Math.max(...all))).toBeGreaterThan(0);
			expect(await seen(page, '#note')).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a Dialog whose window gets low or gets room again', () => {
	const ROOM: Size = { width: 390, height: 700 };
	// The keyboard of an Android phone, and the phone on its side
	const TURNS: [string, Size][] = [
		['390 × 420', { width: 390, height: 420 }],
		['800 × 390', { width: 800, height: 390 }]
	];
	const scroller = (page: Page) => page.raw.evaluate(() => (getComputedStyle(document.querySelector('.t-dialog-body')!).overflowY === 'visible' ? '.t-dialog' : '.t-dialog-body'));
	/** Scrolls what scrolls now until that is at its top. */
	const readTo = async (page: Page, query: string) => {
		const box = await scroller(page);
		await page.raw.locator(query).evaluate((one, box) => (document.querySelector(box)!.scrollTop += one.getBoundingClientRect().top - document.querySelector(box)!.getBoundingClientRect().top + 4), box);
		await page.raw.waitForTimeout(100);
	};
	/** The line of text at the top of what is seen. */
	const line = async (page: Page) => {
		const top = (await page.rect(await scroller(page))).top;
		return page.raw.evaluate((top) => [...document.querySelectorAll('.t-dialog-body p')].findIndex((one) => one.getBoundingClientRect().bottom > top + 1), top);
	};
	const resize = async (page: Page, size: Size) => {
		await page.raw.setViewportSize(size);
		await page.raw.waitForTimeout(150);
	};

	it.each(TURNS)('keeps in sight the field the person is in: %s and back', async (_, low) => {
		const page = await opened('DialogTaskFixture', '#open', ROOM, { pickers: 'yes', lines: '40' });
		try {
			await page.raw.focus('#time');
			await readTo(page, '#name');
			expect(await scroller(page)).toBe('.t-dialog-body');
			expect(await seen(page, '#time')).toBe(true);
			await resize(page, low);
			expect(await scroller(page)).toBe('.t-dialog');
			expect(await seen(page, '#time')).toBe(true);
			await resize(page, ROOM);
			expect(await seen(page, '#time')).toBe(true);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('time');
		} finally {
			await page.close();
		}
	});

	it.each(TURNS)('keeps the text the person was reading, also with the focus in the head: %s and back', async (_, low) => {
		for (const head of ['yes', '']) {
			const page = await opened('DialogReachFixture', '#open', ROOM, { field: 'none', lines: '40', long: 'yes', head });
			try {
				await readTo(page, '.t-dialog-body p:nth-child(20)');
				expect(await line(page)).toBe(19);
				await resize(page, low);
				expect(await scroller(page)).toBe('.t-dialog');
				expect(await line(page)).toBe(19);
				await readTo(page, '.t-dialog-body p:nth-child(30)');
				expect(await line(page)).toBe(29);
				await resize(page, ROOM);
				expect(await line(page)).toBe(29);
			} finally {
				await page.close();
			}
		}
	});

	it('does not go back to a field the person left behind to read on', async () => {
		const page = await opened('DialogTaskFixture', '#open', ROOM, { lines: '60' });
		try {
			await page.raw.focus('#name');
			await readTo(page, '.t-dialog-body>p:nth-of-type(30)');
			const before = await line(page);
			await resize(page, TURNS[0][1]);
			expect(await line(page)).toBe(before);
		} finally {
			await page.close();
		}
	});

	it('leaves the focus of who reads in the content, that is no stop any more once they leave it', async () => {
		const page = await opened('DialogReachFixture', '#open', ROOM, { field: 'none', lines: '40', head: 'yes' });
		const body = page.raw.locator('.t-dialog-body');
		const isReading = () => body.evaluate((one) => one === document.activeElement);
		try {
			await page.raw.keyboard.press('Tab');
			expect(await isReading()).toBe(true);
			await resize(page, TURNS[0][1]);
			expect([await isReading(), await body.getAttribute('tabindex')]).toEqual([true, '0']);
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => page.raw.locator('.t-dialog').evaluate((one) => one.scrollTop)).toBeGreaterThan(0);
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('close');
			await expect.poll(() => body.getAttribute('tabindex')).toBeNull();
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('close');
		} finally {
			await page.close();
		}
	});

	it('stays at its start when nothing was scrolled', async () => {
		const page = await opened('DialogTaskFixture', '#open', ROOM, { lines: '40' });
		try {
			await resize(page, TURNS[0][1]);
			expect(await page.raw.locator('.t-dialog').evaluate((one) => one.scrollTop)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
