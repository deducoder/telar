import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openManual>>;

const SIZES = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];

/** Where the caption of an example sits in its box, and how it is drawn. */
const captionOf = (page: Page, id: string) =>
	page.raw.locator(`[data-demo="${id}"]`).evaluate((demo) => {
		const stage = demo.querySelector<HTMLElement>('[data-stage]')!;
		const caption = demo.querySelector<HTMLElement>('[data-caption]')!;
		const box = stage.getBoundingClientRect();
		const own = caption.getBoundingClientRect();
		const drawn = getComputedStyle(caption);
		return {
			inStage: stage.contains(caption),
			last: stage.lastElementChild === caption,
			left: own.left - box.left,
			right: box.right - own.right,
			// From the piece over it to the caption, and from the caption to the end of its box
			above: own.top - (caption.previousElementSibling?.getBoundingClientRect().bottom ?? box.top),
			below: box.bottom - own.bottom,
			style: [drawn.padding, drawn.borderTop, drawn.font, drawn.color, drawn.textAlign].join(' | ')
		};
	});

for (const theme of behaviorThemes) {
	describe(`the caption of an example that draws no screen (${theme})`, () => {
		for (const size of SIZES) {
			const narrow = size.width < 720;

			it(`stays in its box, under the example and at its margins, at ${size.width}`, async () => {
				const page = await openManual('components/selection', { ...size, theme });
				try {
					for (const id of ['pill-and-segmented', 'segmented-in-a-form']) {
						const at = await captionOf(page, id);
						expect([at.inStage, at.last], id).toEqual([true, true]);
						expect(at.above, id).toBeCloseTo(16, 0);
						expect(at.below, id).toBeCloseTo(narrow ? 24 : 40, 0);
						for (const edge of [at.left, at.right]) expect(edge, id).toBeCloseTo(narrow ? 16 : 48, 0);
						expect(at.style, id).toMatch(/^0px \| 0px none /);
					}
				} finally {
					await page.close();
				}
			}, 90000);

			it(`goes from edge to edge at the foot of an example that draws its own frame, at ${size.width}`, async () => {
				const page = await openManual('components/pagination', { ...size, theme });
				try {
					const at = await captionOf(page, 'pagination');
					expect([at.inStage, at.last]).toEqual([true, true]);
					for (const edge of [at.left, at.right, at.below]) expect(edge).toBeCloseTo(0, 0);
					expect(at.style).toMatch(/^12px 16px \| 1px solid /);
				} finally {
					await page.close();
				}
			}, 90000);
		}
	});
}
