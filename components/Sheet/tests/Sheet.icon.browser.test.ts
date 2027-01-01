import { afterAll, describe, expect, it } from 'vitest';
import tokens from '../../../tokens/tokens.json';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;
const icon = (name: string) => (tokens.icons.base as { name: string; path: string }[]).find((one) => one.name === name)!.path;
const CLOSE = icon('close');
const BACK = icon('arrow_back');

/** Runs `act` in the page and writes down, every frame for `ms`, the path of the icon of the first button of the head. */
const paths = (page: Page, act: string, ms = 700) =>
	page.raw.evaluate(
		async ({ act, ms }) => {
			const seen: string[] = [];
			const start = performance.now();
			(0, eval)(`(${act})()`);
			while (performance.now() - start < ms) {
				const now = document.querySelector('.t-sheet-head > button:first-child path')?.getAttribute('d');
				if (now && seen[seen.length - 1] !== now) seen.push(now);
				await new Promise((resolve) => requestAnimationFrame(resolve));
			}
			return seen;
		},
		{ act, ms }
	);

/**
 * The same as `paths`, on a stopped clock moved 16 ms at a time: a slow machine sees every frame of the turn, as a person does,
 * and not only the few it could draw.
 */
const steps = async (page: Page, act: string, ms = 700) => {
	await stopClock(page);
	return turn(page, act, ms);
};
/** Installed, the clock still runs on its own: it is stopped before a turn starts, and only `turn` moves it. */
const stopClock = async (page: Page) => {
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
};
const turn = async (page: Page, act: string, ms: number) => {
	await page.raw.evaluate((act) => (0, eval)(`(${act})()`), act);
	const seen: string[] = [];
	for (let time = 0; time <= ms; time += 16) {
		const now = await page.raw.evaluate(() => document.querySelector('.t-sheet-head > button:first-child path')?.getAttribute('d'));
		if (now && seen[seen.length - 1] !== now) seen.push(now);
		await page.raw.clock.runFor(16);
	}
	return seen;
};

const fading = (page: Page, act: string) =>
	page.raw.evaluate(async (act) => {
		(0, eval)(`(${act})()`);
		await new Promise((resolve) => requestAnimationFrame(resolve));
		const button = document.querySelector('.t-sheet-head > button:first-child')!;
		return document
			.getAnimations()
			.filter((one) => button.contains((one.effect as KeyframeEffect).target))
			.map((one) =>
				(one.effect as KeyframeEffect).getKeyframes().map((frame) =>
					Object.keys(frame)
						.filter((key) => !['offset', 'easing', 'composite', 'computedOffset'].includes(key))
						.join(',')
				)
			);
	}, act);

async function opened(page: Page) {
	await page.raw.click('#open');
	await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
}

const enter = `() => document.querySelector('#open-first').click()`;
const back = `() => document.querySelector('.t-sheet-head > button:first-child').click()`;

describe('the close of a sheet that turns into back', () => {
	it('is the close itself when the sheet opens, and nothing plays', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			expect(await paths(page, `() => document.querySelector('#open').click()`, 500)).toEqual([CLOSE]);
		} finally {
			await page.close();
		}
	});

	it('turns into the arrow through three bars of one thickness, and ends as the back arrow of Material Symbols', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			const seen = await steps(page, enter);
			expect(seen[0]).toBe(CLOSE);
			expect(seen[seen.length - 1]).toBe(BACK);
			const between = seen.slice(1, -1);
			expect(between.length).toBeGreaterThan(3);
			for (const path of between) expect(path.match(/M/g)).toHaveLength(3);
		} finally {
			await page.close();
		}
	});

	it('turns back into the close in the same way, and ends as the close of Material Symbols', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await page.raw.evaluate(`(${enter})()`);
			await page.raw.waitForFunction((back) => document.querySelector('.t-sheet-head > button:first-child path')?.getAttribute('d') === back, BACK);
			const seen = await steps(page, back);
			expect(seen[0]).toBe(BACK);
			expect(seen[seen.length - 1]).toBe(CLOSE);
			expect(seen.slice(1, -1).length).toBeGreaterThan(3);
		} finally {
			await page.close();
		}
	});

	it('stays the back arrow from one section to the next', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await page.raw.evaluate(`(${enter})()`);
			await page.quiet();
			expect(await paths(page, `() => document.querySelector('#open-second').click()`, 600)).toEqual([BACK]);
		} finally {
			await page.close();
		}
	});

	it('goes where the last tap sent it when it is tapped in the middle: it is one of the two icons, as written', async () => {
		const page = await openFixture('SheetContentFixture', phone);
		try {
			await opened(page);
			await stopClock(page);
			const going = await turn(page, enter, 150);
			expect([CLOSE, BACK]).not.toContain(going[going.length - 1]);
			const seen = await turn(page, back, 900);
			expect(seen[seen.length - 1]).toBe(CLOSE);
			await page.raw.clock.resume();
			await page.settled();
			expect(await page.raw.evaluate(() => document.querySelector('.t-sheet-head h4')!.textContent)).toBe('Root');
		} finally {
			await page.close();
		}
	});

	it('with less motion changes at once, with no shape in between, and the icon only fades', async () => {
		const page = await openFixture('SheetContentFixture', {
			...phone,
			reducedMotion: true
		});
		try {
			await opened(page);
			const seen = await paths(page, enter);
			expect(seen).toEqual([CLOSE, BACK]);
			const again = await fading(page, back);
			expect(again.length).toBeGreaterThan(0);
			for (const keys of again.flat()) expect(keys).toBe('opacity');
		} finally {
			await page.close();
		}
	});
});
