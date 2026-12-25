import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, behaviorThemes } from '../browser/harness';
import { exampleBox } from './drawn';

afterAll(closeHarness);

const PHONE = { width: 390, height: 844, touch: true };
const SIZES = [{ width: 390, height: 844 }, { width: 1280, height: 800 }];

type Page = Awaited<ReturnType<typeof openManual>>;

/** Where the pieces of an example that match sit against its stage: left, top, width, and how far they end over its foot. */
const inStage = async (page: Page, id: string, selector: string) =>
	(await exampleBox(page.raw, id)).locator('[data-stage]').evaluate((stage, selector) => {
		const box = stage.getBoundingClientRect();
		return {
			width: box.width,
			height: box.height,
			pieces: [...stage.querySelectorAll(selector)].map((piece) => {
				const own = piece.getBoundingClientRect();
				return { left: own.left - box.left, top: own.top - box.top, width: own.width, under: box.bottom - own.bottom };
			})
		};
	}, selector);

/** The four states of the bottom action, over the same screen. */
const STATES = ['bottom-action', 'bottom-action-quiet', 'bottom-action-busy', 'bottom-action-disabled'];

describe('the bottom action in Buttons of the manual', () => {
	it('rests at the foot of each of its four screens, 24 from the bottom, and only the waiting one turns into its wait', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			for (const id of STATES) {
				const stage = (await exampleBox(page.raw, id)).locator('[data-stage]');
				await stage.scrollIntoViewIfNeeded();
				const [box, action] = await Promise.all([stage.boundingBox(), stage.locator('.t-actionbar > .t-btn').boundingBox()]);
				expect(Math.round(box!.y + box!.height - (action!.y + action!.height)), id).toBe(24);
			}
			await (await exampleBox(page.raw, 'bottom-action-busy')).locator('.t-actionbar > .t-btn.is-busy .t-spin').waitFor({ state: 'attached' });
			expect(await (await exampleBox(page.raw, 'bottom-action-quiet')).locator('.t-actionbar > a.is-quiet[href]').count()).toBe(1);
			expect(await (await exampleBox(page.raw, 'bottom-action-disabled')).locator('.t-actionbar > button:disabled').count()).toBe(1);
		} finally {
			await page.close();
		}
	}, 60000);

	for (const size of SIZES) {
		it(`draws each of its four screens across its box, at ${size.width}`, async () => {
			const page = await openManual('components/buttons', size);
			try {
				for (const id of STATES) {
					const { width, pieces: [screen] } = await inStage(page, id, '.t-screen');
					expect([screen.left, screen.width], id).toEqual([0, width]);
				}
			} finally {
				await page.close();
			}
		}, 60000);

		it(`draws the screen of its two long lists across their box, at ${size.width}`, async () => {
			const page = await openManual('components/buttons', size);
			try {
				for (const id of ['bottom-action-scroll', 'bottom-action-end']) {
					const { width, pieces: [screen] } = await inStage(page, id, '.t-screen');
					expect([screen.left, screen.width], id).toEqual([0, width]);
				}
			} finally {
				await page.close();
			}
		}, 60000);

		it(`draws each of its four screens whole in its box, the last row 24 over the action, at ${size.width}`, async () => {
			const page = await openManual('components/buttons', size);
			try {
				for (const id of STATES) {
					const box = await inStage(page, id, '.t-screen');
					const [screen] = box.pieces;
					expect([screen.top, screen.under], id).toEqual([0, 0]);
					const row = (await inStage(page, id, '.t-row')).pieces.at(-1)!;
					const action = (await inStage(page, id, '.t-actionbar > .t-btn')).pieces[0];
					expect(action.top - (box.height - row.under), id).toBeGreaterThanOrEqual(24);
				}
			} finally {
				await page.close();
			}
		}, 60000);
	}
});

/** The drawn screens that have no bottom action, by page: a layer over its box, or a screen of its own at the width of the piece. */
const LAYERS = {
	buttons: ['decision-pair-in-a-sheet'],
	sheets: ['1-medium', '2-expanded', '3-section']
};
const SCREENS = {
	'tab-screen': ['tab-screen', 'tab-screen-summary', 'tab-screen-end', 'tab-screen-no-tabs']
};

for (const theme of behaviorThemes) {
	describe(`the other drawn screens of the manual (${theme})`, () => {
		for (const size of SIZES) {
			it(`cover their box with their layer, at ${size.width}`, async () => {
				for (const [name, ids] of Object.entries(LAYERS)) {
					const page = await openManual(`components/${name}`, { ...size, theme });
					try {
						for (const id of ids) {
							await page.raw.locator(`[data-demo="${id}"] .t-veil`).waitFor({ state: 'attached' });
							const { width, height, pieces: [veil] } = await inStage(page, id, '.t-veil');
							expect([veil.left, veil.top, veil.width, veil.under], id).toEqual([0, 0, width, 0]);
							const panel = (await inStage(page, id, '.t-veil ~ [class]')).pieces[0];
							expect([panel.left, panel.width], id).toEqual([0, width]);
							await expect.poll(async () => (await inStage(page, id, '.t-veil ~ [class]')).pieces[0].under, { message: id }).toBeCloseTo(0, 0);
							expect(height, id).toBeGreaterThan(0);
						}
					} finally {
						await page.close();
					}
				}
			}, 90000);

			it(`keep their screen centred at the width of the piece, 480 at most, at ${size.width}`, async () => {
				for (const [name, ids] of Object.entries(SCREENS)) {
					const page = await openManual(`components/${name}`, { ...size, theme });
					try {
						for (const id of ids) {
							const { width, height, pieces: [screen] } = await inStage(page, id, '.t-screen');
							const own = Math.min(480, width);
							expect(height, id).toBe(640);
							expect(screen.width, id).toBeCloseTo(own, 0);
							expect(screen.left, id).toBeCloseTo((width - own) / 2, 0);
						}
					} finally {
						await page.close();
					}
				}
			}, 90000);
		}
	});
}
