import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
/** The sheet has settled there, with nothing that moves it: a medium one ends at the bottom edge of the window. */
const rest = (page: Page, top: number) =>
	expect
		.poll(() =>
			page.raw.evaluate(() => {
				const sheet = document.querySelector('.t-sheet')!;
				const { left, width, top, bottom } = sheet.getBoundingClientRect();
				return [sheet.getAnimations().length, ...[left, width, top, bottom].map(Math.round)];
			})
		)
		.toEqual([0, 0, page.raw.viewportSize()!.width, top, page.raw.viewportSize()!.height]);

describe('a Sheet in a wide window', () => {
	it.each([1023, 1024, 1280, 1440])('sits on the bottom edge from side to side at %i, at two thirds of it, and says nothing', async (width) => {
		const told: string[] = [];
		const page = await openFixture('SheetFixture', { width, height: 900, prepare: async (raw) => void raw.on('console', (message) => message.type() === 'warning' && told.push(message.text())) });
		try {
			await rest(page, 300);
			expect(told).toEqual([]);
			expect(await page.style('.t-sheet', ['borderRadius'])).toEqual({ borderRadius: '28px 28px 0px 0px' });
		} finally {
			await page.close();
		}
	});

	it('opens expanded with `size="full"`, 24 from the top', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 900, props: { size: 'full' } });
		try {
			await rest(page, 24);
		} finally {
			await page.close();
		}
	});

	it('is dragged by its head with the mouse as with a finger: up to expand it, down to its medium height and down again to close it', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 900 });
		const drag = async (by: number) => {
			const { top } = await page.rect('.t-sheet-head');
			await page.raw.mouse.move(1000, top + 24);
			await page.raw.mouse.down();
			await page.raw.mouse.move(1000, top + 24 + by, { steps: 20 });
			await page.raw.mouse.up();
		};
		try {
			await rest(page, 300);
			await drag(-200);
			await rest(page, 24);
			await drag(200);
			await rest(page, 300);
			await drag(400);
			await page.raw.locator('.t-sheet').waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	});

	it.each([390, 1280])('stays where it is while the mouse selects the text of its content, at %i', async (width) => {
		const page = await openFixture('SheetFixture', { width, height: 900 });
		try {
			await rest(page, 300);
			const text = (await page.raw.locator('.t-sheet .body p').first().boundingBox())!;
			await page.raw.mouse.move(text.x + 2, text.y + 4);
			await page.raw.mouse.down();
			await page.raw.mouse.move(text.x + 40, text.y + 400, { steps: 20 });
			await rest(page, 300);
			await page.raw.mouse.up();
			await rest(page, 300);
			expect(await page.raw.evaluate(() => getSelection()!.toString())).not.toBe('');
		} finally {
			await page.close();
		}
	});

	it.each([390, 1280])('ends at the bottom edge when the window gets shorter while the person types, at %i', async (width) => {
		const page = await openFixture('SheetKeyboardFixture', { width, height: 900, props: { size: 'half' } });
		try {
			await page.raw.waitForSelector('.t-sheet');
			await page.raw.focus('.t-sheet input');
			await page.raw.setViewportSize({ width, height: 600 });
			const bottom = () => page.raw.evaluate(() => (document.querySelector('.t-sheet')!.getAnimations().length ? -1 : Math.round(document.querySelector('.t-sheet')!.getBoundingClientRect().bottom)));
			await expect.poll(bottom).toBe(600);
		} finally {
			await page.close();
		}
	});

	it('stays on the bottom edge when the window grows or gets narrow with it open', async () => {
		const page = await openFixture('SheetFixture', { width: 390, height: 900 });
		try {
			await rest(page, 300);
			for (const width of [1440, 390, 1024]) {
				await page.raw.setViewportSize({ width, height: 900 });
				await rest(page, 300);
			}
		} finally {
			await page.close();
		}
	});
});
