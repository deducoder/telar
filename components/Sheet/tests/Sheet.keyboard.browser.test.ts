import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
// What the keyboard of a phone covers at the bottom of the screen.
const KEYS = 320;
type Page = Awaited<ReturnType<typeof openFixture>>;
type Box = { top: number; bottom: number; height: number };

const settle = (page: Page) =>
	page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet')].every((one) => one.getAnimations().length === 0));
const frame = (page: Page) => page.raw.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const box = async (page: Page, selector: string): Promise<Box> => {
	const { top, bottom, height } = await page.rect(selector);
	return { top: Math.round(top), bottom: Math.round(bottom), height: Math.round(height) };
};

async function open(size: 'full' | 'half', withSection = false) {
	const page = await openFixture('SheetKeyboardFixture', { ...phone, props: { size } });
	await page.raw.waitForSelector('.t-sheet');
	await settle(page);
	if (withSection) {
		await page.raw.click('#open-section');
		await page.raw.waitForSelector('#k-inside', { state: 'visible' });
		await settle(page);
	}
	return page;
}

/** The sheet does not move or change its height as the keyboard opens, changes and closes, and its head stays in sight. */
async function stays(page: Page) {
	// The keyboard opens for a field that takes text
	await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-sheet:last-of-type input')?.focus({ preventScroll: true }));
	const before = await box(page, '.t-sheet');
	const veil = await box(page, '.t-veil');
	await page.cutViewport({ height: 760 - KEYS });
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
	expect(await box(page, '.t-veil')).toEqual(veil);
	const head = await box(page, '.t-sheet-head');
	expect(head.top).toBeGreaterThanOrEqual(0);
	expect(head.bottom).toBeLessThanOrEqual(760 - KEYS);
	for (const button of await page.raw.locator('.t-sheet-head button').all()) {
		const one = (await button.boundingBox())!;
		expect(one.y).toBeGreaterThanOrEqual(0);
		expect(one.y + one.height).toBeLessThanOrEqual(760 - KEYS);
	}
	// Another keyboard, and Safari shrinking the layout viewport and scrolling the view as it does on the iPhone
	await page.cutViewport({ height: 760 - KEYS - 40, offsetTop: 80, innerHeight: 760 - KEYS + 40 });
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
	expect(await box(page, '.t-veil')).toEqual(veil);
	await page.cutViewport();
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
}

describe('a sheet on a phone with the keyboard open', () => {
	it('keeps an extended sheet in its place and at its height, with its whole head in sight', async () => {
		const page = await open('full');
		try {
			expect((await box(page, '.t-sheet')).top).toBe(24);
			await stays(page);
		} finally {
			await page.close();
		}
	});

	it('keeps a medium sheet in its place and at its height', async () => {
		const page = await open('half');
		try {
			expect((await box(page, '.t-sheet')).top).toBeGreaterThan(200);
			await stays(page);
		} finally {
			await page.close();
		}
	});

	it('keeps a section open over the sheet in its place and at its height', async () => {
		const page = await open('full', true);
		try {
			await stays(page);
		} finally {
			await page.close();
		}
	});
});
