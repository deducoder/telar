import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;
const MEDIUM = 760 / 3;
const EXTENDED = 24;

const settle = (page: Page) =>
	page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-sheet')).every((sheet) => sheet.getAnimations().length === 0));
const settleAt = (page: Page, at: number) =>
	page.raw.waitForFunction(
		(to) => {
			const sheet = document.querySelectorAll('.t-sheet')[document.querySelectorAll('.t-sheet').length - 1];
			return Math.abs(sheet.getBoundingClientRect().top - to) < 1 && sheet.getAnimations().length === 0;
		},
		at
	);

/** Where the top sheet rests: Safari of an iPhone paints its bottom bar with what reaches the bottom edge of the screen. */
const rest = (page: Page) =>
	page.evaluate(() => {
		const sheets = document.querySelectorAll<HTMLElement>('.t-sheet');
		const sheet = sheets[sheets.length - 1];
		const box = sheet.getBoundingClientRect();
		const body = sheet.querySelector<HTMLElement>('.body')!;
		return {
			transform: getComputedStyle(sheet).transform,
			top: box.top,
			bottom: box.bottom,
			pad: parseFloat(getComputedStyle(body).paddingBottom)
		};
	});

async function expectAtRest(page: Page) {
	// It settles in the frame after what moved it ends
	await page.raw
		.waitForFunction(
			(medium) => {
				const sheets = document.querySelectorAll('.t-sheet');
				const sheet = sheets[sheets.length - 1];
				return getComputedStyle(sheet).transform === 'none' && Math.abs(sheet.getBoundingClientRect().top - medium) < 1;
			},
			MEDIUM,
			{ timeout: 2000 }
		)
		.catch(() => undefined);
	const at = await rest(page);
	expect(at.transform).toBe('none');
	expect(at.top).toBeCloseTo(MEDIUM, 0);
	expect(at.bottom).toBeCloseTo(760, 0);
	// Nothing of it is below the screen, so the body leaves no room for a hidden part.
	expect(at.pad).toBe(0);
}

async function dragHead(page: Page, by: number) {
	const head = await page.rect('.t-sheet .t-sheet-head h4');
	const x = head.left + head.width / 2;
	const y = head.top + 4;
	const finger = await page.finger();
	await finger.down({ x, y });
	for (let step = 1; step <= 6; step++) await finger.move({ x, y: y + (by * step) / 6 });
	await finger.up();
}

describe('a half-height sheet at rest on a phone', () => {
	it('reaches the bottom edge of the screen with no transform once it has opened', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});

	// A third of the screen is rarely a whole pixel (760 / 3 is 253.33): Safari of an iPhone then draws what sticks to the
	// top of the body a sliver apart from what scrolls under it, and that sliver shows above it.
	it('rests on a whole pixel, at rest and while it moves to its place', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await expectAtRest(page);
			const at = await rest(page);
			expect(at.top).toBe(Math.round(at.top));
			await dragHead(page, 40);
			await settleAt(page, MEDIUM);
			const moved = await page.evaluate(() => {
				const sheets = document.querySelectorAll<HTMLElement>('.t-sheet');
				return sheets[sheets.length - 1].getBoundingClientRect().top;
			});
			expect(moved).toBe(Math.round(moved));
		} finally {
			await page.close();
		}
	});

	it('reaches it again when it goes back to half height from expanded', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.click('#grow');
			await settleAt(page, EXTENDED);
			await dragHead(page, 200);
			await settleAt(page, MEDIUM);
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});

	it('reaches it again when it comes back from a drag that does not close it', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await dragHead(page, 40);
			await settleAt(page, MEDIUM);
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});

	it('reaches it with a section open on it', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await page.raw.click('#open-section');
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Section');
			await settle(page);
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});

	it('opens again as the moved box, and reaches the bottom edge once it has risen', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await settle(page);
			await expectAtRest(page);
			await page.raw.getByRole('button', { name: 'Close' }).click();
			await page.raw.waitForFunction(() => !document.querySelector('.t-sheet'));
			await page.raw.click('#open');
			// While it rises it is the box of an expanded sheet moved down, as on the first time
			const rising = await page.evaluate(() => getComputedStyle(document.querySelector('.t-sheet')!).transform);
			expect(rising).not.toBe('none');
			await settle(page);
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});

	it('reaches it although the product runs an endless or paused animation on the sheet', async () => {
		const page = await openFixture('SheetMotionFixture', phone);
		try {
			await page.raw.click('#open');
			await page.evaluate(() => {
				const sheet = document.querySelector('.t-sheet')!;
				sheet.animate([{ outlineColor: 'transparent' }, { outlineColor: 'transparent' }], { duration: 1000, iterations: Infinity });
				sheet.animate([{ outlineWidth: '0px' }, { outlineWidth: '0px' }], { duration: 1000 }).pause();
			});
			await expectAtRest(page);
		} finally {
			await page.close();
		}
	});
});

describe("Safari's bottom bar while a sheet rises on a phone", () => {
	// A loaded machine paints few frames, far apart: the test reads the same with the page busy every frame
	it.each([0, 250])('takes the color of the sheet from the first frame: the last still fixed piece on the bottom edge has it, busy %i ms a frame', async (busy) => {
		const page = await openFixture('SheetMotionFixture', { ...phone, busy });
		try {
			const colors = await page.evaluate(async () => {
				// Safari paints the bar with the last fixed piece on the bottom edge that nothing moves with `transform`.
				const edge = () => {
					const pieces = [...document.querySelectorAll<HTMLElement>('body *')].filter((one) => {
						const style = getComputedStyle(one);
						const box = one.getBoundingClientRect();
						return style.position === 'fixed' && style.transform === 'none' && box.height > 0 && box.top < innerHeight && box.bottom >= innerHeight - 0.5;
					});
					const last = pieces[pieces.length - 1];
					return last ? getComputedStyle(last).backgroundColor : 'none';
				};
				(document.querySelector('#open') as HTMLElement).click();
				await new Promise((resolve) => requestAnimationFrame(resolve));
				// The rise is read at fixed moments of its time, 16 ms apart, and not on the frames a machine manages to paint
				const moving = document.getAnimations();
				moving.forEach((one) => one.pause());
				const end = Math.max(0, ...moving.map((one) => Number(one.effect!.getComputedTiming().endTime)));
				const seen: string[] = [];
				for (let at = 0; at < end; at += 16) {
					moving.forEach((one) => (one.currentTime = at));
					seen.push(edge());
				}
				moving.forEach((one) => one.finish());
				await new Promise((resolve) => requestAnimationFrame(resolve));
				seen.push(edge());
				return { seen, sheet: getComputedStyle(document.querySelector('.t-sheet')!).backgroundColor };
			});
			expect(colors.seen.length).toBeGreaterThan(5);
			expect(new Set(colors.seen)).toEqual(new Set([colors.sheet]));
			await settle(page);
			await expectAtRest(page);
			expect(await page.evaluate(() => document.querySelector('.t-veil')!.nextElementSibling!.matches('.t-sheet'))).toBe(true);
		} finally {
			await page.close();
		}
	});
});
