import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openManual>>;

/** The examples that draw a screen and say what they show, by page. */
const SCREENS = {
	buttons: ['bottom-action', 'bottom-action-quiet', 'bottom-action-busy', 'bottom-action-disabled'],
	sheets: ['three-levels-settings', 'three-levels-list', 'three-levels-item']
};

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

/** Whether the caption is what is seen at its own place, with the example at rest, and where it sits against the screen and the bar. */
const atRest = (page: Page, id: string) =>
	page.raw.locator(`[data-demo="${id}"]`).evaluate((demo) => {
		const stage = demo.querySelector<HTMLElement>('[data-stage]')!;
		const caption = demo.querySelector<HTMLElement>('[data-caption]')!;
		window.scrollBy(0, demo.getBoundingClientRect().bottom - window.innerHeight);
		const own = caption.getBoundingClientRect();
		const around = demo.getBoundingClientRect();
		const points = [[own.left + 20, own.top + 2], [own.left + own.width / 2, own.top + own.height / 2], [own.left + 20, own.bottom - 2]];
		return {
			scrolled: stage.scrollTop,
			seen: points.every(([x, y]) => caption.contains(document.elementFromPoint(x, y))),
			inBox: own.top >= around.top && own.bottom <= around.bottom,
			underScreen: own.top - stage.getBoundingClientRect().bottom,
			overBar: demo.querySelector('[data-bar]')!.getBoundingClientRect().top - own.bottom
		};
	});

for (const theme of behaviorThemes) {
	describe(`the caption of an example that draws a screen (${theme})`, () => {
		for (const size of SIZES) {
			it(`is read with the example at rest, under its screen and over its bar, at ${size.width}`, async () => {
				for (const [name, ids] of Object.entries(SCREENS)) {
					const page = await openManual(`components/${name}`, { ...size, theme });
					try {
						// Every example of the page that draws a screen and has a caption is in the list
						const captioned = await page.raw.locator('[data-demo]:has([data-stage].screen):has([data-caption])').evaluateAll((all) => all.map((one) => one.getAttribute('data-demo')));
						expect(captioned).toEqual(ids);
						for (const id of ids) {
							const at = await atRest(page, id);
							expect([at.scrolled, at.seen, at.inBox], id).toEqual([0, true, true]);
							expect(at.underScreen, id).toBeCloseTo(0, 0);
							expect(at.overBar, id).toBeCloseTo(0, 0);
						}
					} finally {
						await page.close();
					}
				}
			}, 90000);

			it(`is drawn as the caption of an example that draws its own frame, at ${size.width}`, async () => {
				const flush = await openManual('components/pagination', { ...size, theme });
				const drawn: string[] = [];
				try {
					drawn.push((await captionOf(flush, 'pagination')).style);
				} finally {
					await flush.close();
				}
				for (const [name, ids] of Object.entries(SCREENS)) {
					const page = await openManual(`components/${name}`, { ...size, theme });
					try {
						for (const id of ids) {
							const at = await captionOf(page, id);
							expect(at.style, id).toBe(drawn[0]);
							for (const edge of [at.left, at.right]) expect(edge, id).toBeCloseTo(0, 0);
						}
					} finally {
						await page.close();
					}
				}
			}, 90000);

			it(`stays over the code once it is open, at ${size.width}`, async () => {
				const page = await openManual('components/buttons', { ...size, theme });
				try {
					const demo = page.raw.locator('[data-demo="bottom-action"]');
					await demo.getByRole('button', { name: 'Ver código' }).click();
					await demo.locator('[data-code] code').first().waitFor();
					const bottom = async (part: string) => (await demo.locator(part).boundingBox())!;
					const [caption, bar, code] = [await bottom('[data-caption]'), await bottom('[data-bar]'), await bottom('[data-code]')];
					expect(bar.y).toBeCloseTo(caption.y + caption.height, 0);
					expect(code.y).toBeCloseTo(bar.y + bar.height, 0);
				} finally {
					await page.close();
				}
			}, 90000);
		}
	});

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
