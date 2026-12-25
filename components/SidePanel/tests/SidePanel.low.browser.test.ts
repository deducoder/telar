import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const PANEL = '.t-sidepanel--zones';
const detail = async (size: { width: number; height: number }, props: Record<string, string>) => {
	const page = await openFixture('SidePanelZonesFixture', { ...size, props });
	page.raw.setDefaultTimeout(5000);
	return page;
};
const scrolled = (page: Page, query: string) => page.raw.locator(query).evaluate((one) => one.scrollTop);
const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.className);

// A computer window that is low, and a zoom of 400 % on a screen of 1280 × 1024
describe.each([['1024 × 200', { width: 1024, height: 200 }], ['320 × 256', { width: 320, height: 256 }]])('a SidePanel with zones in a window of %s', (_, size) => {
	it('scrolls whole, with its head and its foot, and all of it is seen in it', async () => {
		const page = await detail(size, { lines: '30' });
		try {
			const panel = await page.rect(PANEL);
			expect(panel.top >= 0 && panel.bottom <= size.height).toBe(true);
			expect(await page.raw.locator('.t-sidepanel-body').evaluate((body) => body.scrollHeight - body.clientHeight)).toBe(0);
			expect(await page.raw.locator(PANEL).evaluate((one) => one.scrollWidth - one.clientWidth)).toBe(0);
			for (const query of ['#head h2', '.line:first-child', '.line:last-child', '#save']) {
				await page.raw.locator(query).evaluate((one) => one.scrollIntoView({ block: 'nearest' }));
				const box = await page.rect(query);
				expect(box.top >= panel.top - 0.5 && box.bottom <= panel.bottom + 0.5, query).toBe(true);
			}
			await page.raw.locator(PANEL).evaluate((one) => (one.scrollTop = 1e6));
			expect(Math.round(panel.bottom - (await page.rect('#foot')).bottom)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it('is read with the arrows from a control of its head, with no other stop between the head and the foot', async () => {
		const page = await detail(size, { lines: '30' });
		try {
			await page.raw.focus('#close');
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => scrolled(page, PANEL)).toBeGreaterThan(0);
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('save');
		} finally {
			await page.close();
		}
	});

	it('is itself the stop when nothing in it can be reached', async () => {
		const page = await detail(size, { lines: '30', head: 'none', foot: 'none' });
		try {
			await expect.poll(() => page.raw.locator(PANEL).getAttribute('tabindex')).toBe('0');
			expect(await page.raw.locator('.t-sidepanel-body').getAttribute('tabindex')).toBeNull();
			await page.raw.focus(PANEL);
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => scrolled(page, PANEL)).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});
});

describe('a SidePanel with zones in a window with room', () => {
	it('keeps its head and its foot still, and is no stop itself', async () => {
		const page = await detail({ width: 1024, height: 441 }, { lines: '30' });
		try {
			expect(await page.raw.locator('.t-sidepanel-body').evaluate((body) => body.scrollHeight > body.clientHeight)).toBe(true);
			expect(await page.raw.locator(PANEL).evaluate((one) => one.scrollHeight - one.clientHeight)).toBe(0);
			await expect.poll(() => page.raw.locator('.t-sidepanel-body').getAttribute('tabindex')).toBe('0');
			expect(await page.raw.locator(PANEL).getAttribute('tabindex')).toBeNull();
		} finally {
			await page.close();
		}
	});
});

describe('a SidePanel with zones whose window gets low or gets room again', () => {
	const ROOM = { width: 1024, height: 700 };
	const BODY = '.t-sidepanel-body';
	const resize = (page: Page, height: number) => page.raw.setViewportSize({ width: 1024, height });
	/** The line of text at the top of what scrolls. */
	const line = (page: Page, query: string) =>
		page.raw.evaluate((query) => {
			const top = document.querySelector(query)!.getBoundingClientRect().top;
			return [...document.querySelectorAll('.line')].findIndex((one) => one.getBoundingClientRect().bottom > top + 1);
		}, query);

	it('keeps the text the person was reading, there and back', async () => {
		const page = await detail(ROOM, { lines: '60' });
		try {
			// Safari tells a scroll some frames after it
			await page.raw.locator(BODY).evaluate(
				(body) =>
					new Promise((done) => {
						body.addEventListener('scroll', done, { once: true });
						body.scrollTop = 24 * 20 + 8;
					}).then(() => undefined)
			);
			const before = await line(page, BODY);
			expect(before).toBeGreaterThan(15);
			await resize(page, 400);
			await expect.poll(() => line(page, PANEL)).toBe(before);
			// It stays there
			await page.settled();
			expect(await line(page, PANEL)).toBe(before);
			await resize(page, 700);
			await expect.poll(() => line(page, BODY)).toBe(before);
		} finally {
			await page.close();
		}
	});
});
