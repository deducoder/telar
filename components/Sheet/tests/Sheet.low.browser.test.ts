import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
type Size = { width: number; height: number };
const frames = (page: Page) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
async function rest(page: Page) {
	for (let look = 0; look < 2; look++) {
		await page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet, .t-sheet *')].every((one) => one.getAnimations().length === 0));
		await frames(page);
		await frames(page);
	}
}
async function open(size: Size, props: Record<string, string> = {}): Promise<Page> {
	const page = await openFixture('SheetZonesFixture', { ...size, touch: true, props: { lines: '30', ...props } });
	page.raw.setDefaultTimeout(5000);
	await page.raw.click('#open');
	await page.raw.waitForSelector('.t-sheet');
	await rest(page);
	return page;
}
const top = async (page: Page) => Math.round((await page.rect('.t-sheet')).top);
const pull = async (page: Page, by: number) => {
	const grab = await page.rect('.t-sheet .grab');
	const at = { x: grab.left + grab.width / 2, y: grab.top + 2 };
	await page.swipe(at, { ...at, y: at.y + by });
};

// A phone on its side, a zoom of 400 % on a screen of 1280 × 1024, and the height where it starts
const LOW: Size[] = [{ width: 640, height: 320 }, { width: 320, height: 256 }, { width: 390, height: 440 }];

describe('a Sheet with zones in a low window', () => {
	it.each(LOW)('opens expanded, with its head and its foot in sight: $width × $height', async (size) => {
		for (const props of [{}, { head: 'none' }] as Record<string, string>[]) {
			const page = await open(size, props);
			try {
				expect(await top(page), JSON.stringify(props)).toBe(24);
				expect(Math.round((await page.rect('.t-sheet-foot')).bottom)).toBe(size.height);
				// The end of the content is reached over the foot
				await page.raw.evaluate(() => (document.querySelector('.t-sheet .body')!.scrollTop = 1e6));
				expect((await page.rect('.t-sheet .body>p:nth-last-of-type(1)')).bottom).toBeLessThanOrEqual((await page.rect('.t-sheet-foot')).top);
			} finally {
				await page.close();
			}
		}
	});

	it('has no medium height to go to: a short pull leaves it there and a long one closes it', async () => {
		const page = await open(LOW[0]);
		try {
			await pull(page, 30);
			await rest(page);
			expect(await top(page)).toBe(24);
			await pull(page, 200);
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	});

	it('keeps its height in a section, with zones or without, and grows for one that has them', async () => {
		for (const [props, before] of [[{ one: 'plain' }, 24], [{ one: 'free' }, 24], [{ head: 'none', foot: 'none', one: 'free' }, 107]] as [Record<string, string>, number][]) {
			const page = await open(LOW[0], props);
			try {
				expect(await top(page), JSON.stringify(props)).toBe(before);
				await page.raw.evaluate(() => document.querySelector<HTMLElement>('#to-one')!.click());
				await page.raw.waitForSelector('#note', { state: 'visible' });
				await rest(page);
				expect(await top(page), JSON.stringify(props)).toBe(24);
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForSelector('#name', { state: 'visible' });
				await rest(page);
				expect(await top(page), JSON.stringify(props)).toBe(before);
			} finally {
				await page.close();
			}
		}
	});

	it('goes back to medium when the window gets room again', async () => {
		const page = await open({ width: 390, height: 800 });
		try {
			const medium = await top(page);
			expect(medium).toBeGreaterThan(200);
			await page.raw.setViewportSize({ width: 800, height: 390 });
			await rest(page);
			await expect.poll(() => top(page)).toBe(24);
			await page.raw.setViewportSize({ width: 390, height: 800 });
			await expect.poll(() => top(page)).toBe(medium);
		} finally {
			await page.close();
		}
	});
});

it('a Sheet with no zones keeps its medium height in a low window', async () => {
	const page = await open(LOW[0], { head: 'none', foot: 'none' });
	try {
		expect(await top(page)).toBe(107);
	} finally {
		await page.close();
	}
});
