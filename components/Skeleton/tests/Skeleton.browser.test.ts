import { afterAll, describe, expect, it } from 'vitest';
import { PNG } from 'pngjs';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const DRAWN = ['display', 'width', 'height', 'backgroundColor', 'borderRadius', 'animationName', 'animationDuration', 'animationTimingFunction', 'animationIterationCount', 'outlineStyle'] as const;
const drawn = (page: FixturePage, id: string) => page.style(`#${id}`, [...DRAWN]);
/** Every form, and a rectangle with each radius, with the token of its corners. */
const CORNERS = { rectangle: '--radius-card', line: '--radius-pill', pill: '--radius-pill', circle: '--radius-pill', card: '--radius-card', photo: '--radius-photo', inner: '--radius-inner', block: '--radius-block' };
const IDS = Object.keys(CORNERS);

/** The color of the pixel in the middle of a piece, and of the one of the page beside it. */
async function pixels(page: FixturePage, id: string): Promise<number[][]> {
	const { left, top, width, height } = await page.rect(`#${id}`);
	const image = PNG.sync.read(await page.raw.screenshot({ animations: 'disabled' }));
	const scale = image.width / (await page.raw.evaluate(() => innerWidth));
	return [left + width / 2, left - 8].map((x) => {
		const at = (Math.round((top + height / 2) * scale) * image.width + Math.round(x * scale)) * 4;
		return [...image.data.subarray(at, at + 3)];
	});
}

describe('Skeleton, as it is drawn', () => {
	it('takes the size the product asks for, and each form and radius is the same as written by hand', async () => {
		const page = await openFixture('SkeletonFixture', { reducedMotion: true });
		try {
			const size = async (id: string) => {
				const { width, height } = await page.rect(`#${id}`);
				return [Math.round(width), height];
			};
			expect(await size('rectangle')).toEqual([296, 96]);
			expect(await size('circle')).toEqual([96, 96]);
			expect(await size('line')).toEqual([296, 12]);
			expect(await size('sized')).toEqual([178, 12]);
			expect(await size('square')).toEqual([48, 48]);
			for (const id of IDS) expect(await drawn(page, id), id).toEqual(await drawn(page, `${id}-class`));
		} finally {
			await page.close();
		}
	});

	it.each([
		['light', [0.08, 0.07, 0.06, 0.05]],
		['dark', [0.98, 0.96, 0.93, 0.05]]
	] as const)('leaves the classes a product writes by hand as they were in v0.15.0, in %s', async (theme, veil) => {
		const page = await openFixture('SkeletonFixture', { theme });
		try {
			const same = { display: 'block', animationName: 't-pulse', animationDuration: '1.6s', animationIterationCount: 'infinite', outlineStyle: 'none' };
			expect(await page.style('#rectangle-class', [...DRAWN])).toMatchObject({ ...same, height: '96px', borderRadius: '16px' });
			expect(await page.style('#line-class', [...DRAWN])).toMatchObject({ ...same, height: '12px', borderRadius: '999px' });
			for (const id of ['rectangle-class', 'line-class']) expect((await drawn(page, id)).backgroundColor.match(/[\d.]+/g)!.map((part) => Math.round(Number(part) * 100) / 100), id).toEqual(veil);
		} finally {
			await page.close();
		}
	});

	it('has in each form and radius the corners of its token', async () => {
		const page = await openFixture('SkeletonFixture', { reducedMotion: true });
		try {
			for (const [id, token] of Object.entries(CORNERS)) expect((await page.style(`#${id}`, ['borderRadius'])).borderRadius, id).toBe(await page.variable('.telar', token));
		} finally {
			await page.close();
		}
	});

	it('keeps a circle round from one measure, in a row and in a column that stretch what they hold', async () => {
		const page = await openFixture('SkeletonFixture', { reducedMotion: true });
		try {
			const size = async (id: string) => {
				const { width, height } = await page.rect(`#${id}`);
				return [width, height].map(Math.round);
			};
			expect(await size('row-width')).toEqual([48, 48]);
			expect(await size('row-height')).toEqual([48, 48]);
			// A string too: a part of the width of its row or column is its height as well
			expect(await size('row-share')).toEqual([59, 59]);
			expect(await size('column-width')).toEqual([59, 59]);
			expect(await size('column-height')).toEqual([48, 48]);
		} finally {
			await page.close();
		}
	});

	it('beats in --motion-pulse while it is in sight', async () => {
		const page = await openFixture('SkeletonFixture');
		try {
			for (const id of IDS) {
				expect(await page.style(`#${id}`, ['animationName', 'animationDuration', 'animationIterationCount'])).toEqual({ animationName: 't-pulse', animationDuration: '1.6s', animationIterationCount: 'infinite' });
			}
		} finally {
			await page.close();
		}
	});

	it('stands still for who asked for less motion', async () => {
		const page = await openFixture('SkeletonFixture', { reducedMotion: true });
		try {
			for (const id of IDS) expect((await page.style(`#${id}`, ['animationName'])).animationName).toBe('none');
		} finally {
			await page.close();
		}
	});

	it.each(['light', 'dark'] as const)('is told apart from the page in %s', async (theme) => {
		const page = await openFixture('SkeletonFixture', { theme, height: 2000, reducedMotion: true });
		try {
			for (const id of IDS) {
				const [inside, outside] = await pixels(page, id);
				expect(inside, id).not.toEqual(outside);
			}
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit').each(['light', 'dark'] as const)('keeps an outline with forced colors in %s', async (scheme) => {
		const page = await openFixture('SkeletonFixture', { theme: scheme, reducedMotion: true, prepare: (raw) => raw.emulateMedia({ forcedColors: 'active', colorScheme: scheme }) });
		try {
			for (const id of IDS) expect(await page.style(`#${id}`, ['outlineStyle', 'outlineWidth']), id).toEqual({ outlineStyle: 'solid', outlineWidth: '1px' });
		} finally {
			await page.close();
		}
	});

	it('is not in what a screen reader reads of its container', async () => {
		const page = await openFixture('SkeletonFixture', { reducedMotion: true });
		try {
			expect((await page.raw.locator('#shapes').ariaSnapshot()).trim()).toBe('');
		} finally {
			await page.close();
		}
	});
});
