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
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => page.raw.locator('.t-dialog').evaluate((dialog) => dialog.scrollTop)).toBeGreaterThan(0);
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
			expect(await at(page)).toEqual([0]);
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
