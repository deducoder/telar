import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const PANEL = '.t-sidepanel--zones';
const BODY = '.t-sidepanel-body';

async function detail(props: Record<string, string> = {}, { width = 1440, height = 800 } = {}): Promise<Page> {
	const page = await openFixture('SidePanelZonesFixture', { width, height, props });
	page.raw.setDefaultTimeout(5000);
	return page;
}

describe('a SidePanel with zones', () => {
	it('shows in each zone what the product put, where the product put it, one under the other and the foot at the bottom', async () => {
		const page = await detail();
		try {
			const [panel, head, first, second, foot, save] = await Promise.all([PANEL, '#head', '.line:nth-child(1)', '.line:nth-child(2)', '#foot', '#save'].map((one) => page.rect(one)));
			expect(head.bottom).toBeLessThanOrEqual(first.top);
			expect(second.bottom).toBeLessThanOrEqual(foot.top);
			// Neither a gap between what the content holds nor a place for the button: those are of the product
			expect([second.top - first.bottom, save.left - panel.left, panel.bottom - foot.bottom].map(Math.round)).toEqual([0, 24, 24]);
		} finally {
			await page.close();
		}
	});

	it('leaves no room for a head or a foot it does not have, also when its content scrolls to its end', async () => {
		const page = await detail({ head: 'none', foot: 'none', lines: '80' });
		try {
			const [panel, body, first] = await Promise.all([page.rect(PANEL), page.rect(BODY), page.rect('.line')]);
			expect([body.top - panel.top, first.top - panel.top, panel.bottom - body.bottom].map(Math.round)).toEqual([0, 20, 0]);
			await page.raw.locator(BODY).evaluate((body) => (body.scrollTop = 1e6));
			expect(Math.round(panel.bottom - (await page.rect('.line:last-child')).bottom)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it.each([[1440, 800], [1024, 600]])('scrolls a content taller than it in a window of %s × %s, with its head and its foot in sight', async (width, height) => {
		const page = await detail({ lines: '80' }, { width, height });
		try {
			const still = () => Promise.all([PANEL, '#head', '#close', '#foot', '#save', '.t-sidenav'].map((one) => page.rect(one)));
			const before = await still();
			for (const box of before) expect(box.top >= 0 && box.bottom <= height).toBe(true);
			expect([before[0].top, before[0].height]).toEqual([before[5].top, before[5].height]);
			const first = await page.rect('.line');
			await page.raw.mouse.move(before[0].left + 100, height / 2);
			await page.raw.mouse.wheel(0, 300);
			await page.raw.waitForFunction(() => document.querySelector('.t-sidepanel-body')!.scrollTop > 200);
			expect((await page.rect('.line')).top).toBeLessThan(first.top - 200);
			expect(await still()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('is a block of the page as tall as the navigation, which folds beside it and comes back when it closes', async () => {
		const page = await detail();
		try {
			const wide = (value: number) => expect.poll(async () => Math.round((await page.rect('.t-sidenav')).width)).toBe(value);
			await wide(72);
			const [panel, nav] = [await page.rect(PANEL), await page.rect('.t-sidenav')];
			expect([panel.top, panel.height].map(Math.round)).toEqual([nav.top, nav.height].map(Math.round));
			expect(await page.style(PANEL, ['position'])).toEqual({ position: 'static' });
			await page.raw.click('#close');
			await wide(248);
		} finally {
			await page.close();
		}
	});

	it.each([1440, 800])('is told by a screen reader with the name the product gives it, at %s', async (width) => {
		const page = await detail({}, { width });
		try {
			expect(await page.raw.getByRole('complementary', { name: 'Detalle del elemento uno', exact: true }).count()).toBe(1);
			expect(await page.raw.getByRole('dialog').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([1023, 800])('is the same panel beside the page at %s, inside the window', async (width) => {
		const page = await detail({}, { width });
		try {
			expect(await page.style(PANEL, ['position'])).toEqual({ position: 'static' });
			expect((await page.rect(PANEL)).right).toBeLessThanOrEqual(width);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('closes and opens with what the product says', async () => {
		const page = await detail({ shut: 'yes' });
		try {
			expect(await page.raw.locator(PANEL).count()).toBe(0);
			await page.raw.click('#open');
			await page.raw.locator(PANEL).waitFor();
			await page.raw.click('#close');
			await page.raw.locator(PANEL).waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	});
});

describe('the content of a SidePanel that scrolls', () => {
	const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.className);
	const stop = (page: Page) => page.raw.locator(BODY).getAttribute('tabindex');

	it('is reached with Tab and scrolls with the arrows when it has nothing to reach', async () => {
		const page = await detail({ lines: '80' });
		try {
			await expect.poll(() => stop(page)).toBe('0');
			await page.raw.focus('#close');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('t-sidepanel-body');
			expect(await page.raw.getByRole('group', { name: 'Detalle del elemento uno', exact: true }).count()).toBe(1);
			await page.raw.keyboard.press('ArrowDown');
			await expect.poll(() => page.raw.locator(BODY).evaluate((body) => body.scrollTop)).toBeGreaterThan(0);
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('save');
		} finally {
			await page.close();
		}
	});

	it('is no stop when it fits or has a field, and is one as soon as it grows', async () => {
		const [fits, field] = [await detail(), await detail({ lines: '80', field: 'yes' })];
		try {
			expect([await stop(fits), await stop(field)]).toEqual([null, null]);
			await fits.raw.click('#more');
			await expect.poll(() => stop(fits)).toBe('0');
		} finally {
			await fits.close();
			await field.close();
		}
	});

	it('becomes a stop and stops being one without an error in the page', async () => {
		const page = await detail();
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		try {
			await page.raw.click('#more');
			await expect.poll(() => stop(page)).toBe('0');
			await page.raw.setViewportSize({ width: 1440, height: 4000 });
			await expect.poll(() => stop(page)).toBeNull();
			await page.raw.setViewportSize({ width: 1440, height: 800 });
			await expect.poll(() => stop(page)).toBe('0');
			await page.raw.waitForTimeout(200);
			expect(errors).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('the width of a SidePanel with zones', () => {
	it.each([
		['the one the product chooses', '520', 1440, 520],
		['the one the product chooses', '520', 1024, 520],
		['400 when the product chooses none', '', 1440, 400],
		['360 when the product chooses none in a window under 1280', '', 1024, 360]
	])('is %s (%s at %s)', async (_, chosen, width, wide) => {
		const page = await detail(chosen ? { width: chosen } : {}, { width });
		try {
			expect(Math.round((await page.rect(PANEL)).width)).toBe(wide);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('gives way before leaving the window when it does not fit beside the navigation', async () => {
		const page = await detail({ width: '1200' }, { width: 1024 });
		try {
			expect((await page.rect(PANEL)).right).toBeLessThanOrEqual(1024 - 16);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});
});
