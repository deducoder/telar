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

const TRY = 'try-bottom-action';
/** The states of the bottom action, by the control that gives each one: over the same screen. */
const STATES = ['Quieta', 'Esperando', 'Desactivada'];
const flip = (page: Page, id: string, name: string) => page.raw.locator(`[data-demo="${id}"]`).getByRole('switch', { name, exact: true }).click();

describe('the bottom action that is tried in Buttons of the manual', () => {
	it('rests at the foot of its screen, 24 from the bottom, in each state, and only the waiting one turns into its wait', async () => {
		const page = await openManual('components/buttons', PHONE);
		try {
			const stage = page.raw.locator(`[data-demo="${TRY}"] [data-stage]`);
			await stage.scrollIntoViewIfNeeded();
			const rests = async (name: string) => {
				const [box, action] = await Promise.all([stage.boundingBox(), stage.locator('.t-actionbar > .t-btn').boundingBox()]);
				expect(Math.round(box!.y + box!.height - (action!.y + action!.height)), name).toBe(24);
			};
			await rests('Normal');
			expect(await stage.locator('.t-actionbar > a[href]:not(.is-quiet)').count()).toBe(1);
			const looks = { Quieta: 'a.is-quiet[href]', Esperando: '.is-busy .t-spin', Desactivada: 'button:disabled' };
			for (const name of STATES) {
				await flip(page, TRY, name);
				await stage.locator(`.t-actionbar > ${looks[name as keyof typeof looks]}`).waitFor({ state: 'attached' });
				await rests(name);
				await flip(page, TRY, name);
				await expect.poll(() => stage.locator(`.t-actionbar > ${looks[name as keyof typeof looks]}`).count(), { message: name }).toBe(0);
			}
		} finally {
			await page.close();
		}
	}, 60000);

	for (const size of SIZES) {
		it(`draws its screen whole across its box in each state, the last row 24 over the action, at ${size.width}`, async () => {
			const page = await openManual('components/buttons', size);
			try {
				for (const name of ['Normal', ...STATES]) {
					if (name !== 'Normal') await flip(page, TRY, name);
					const box = await inStage(page, TRY, '.t-screen');
					const [screen] = box.pieces;
					expect([screen.left, screen.width, screen.top, screen.under], name).toEqual([0, box.width, 0, 0]);
					const row = (await inStage(page, TRY, '.t-row')).pieces.at(-1)!;
					const action = (await inStage(page, TRY, '.t-actionbar > .t-btn')).pieces[0];
					expect(action.top - (box.height - row.under), name).toBeGreaterThanOrEqual(24);
					if (name !== 'Normal') await flip(page, TRY, name);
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
	}
});

describe('the button and the add button that are tried in Buttons of the manual', () => {
	for (const size of [{ width: 320, height: 844 }, ...SIZES]) {
		it(`are in the middle of a box that keeps its height whatever is chosen, at ${size.width}`, async () => {
			const page = await openManual('components/buttons', size);
			try {
				for (const [id, steps] of [['try-button', ['', 'Esperando', 'A todo el ancho', 'Desactivado', 'Con su razón']], ['try-add-button', ['', 'Enlace', 'Desactivado']]] as const) {
					const heights = new Set<number>();
					for (const step of steps) {
						if (step) await flip(page, id, step);
						const { width, height, pieces: [button] } = await inStage(page, id, '.t-btn');
						expect(Math.abs(button.left - (width - button.left - button.width)), `${id} ${step}`).toBeLessThanOrEqual(1);
						heights.add(Math.round(height));
					}
					expect([...heights], id).toHaveLength(1);
				}
				expect(await page.raw.locator('[data-demo="try-button"] .t-btn-reason').innerText()).toContain('Escribe un mensaje primero.');
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('turns off what does not apply and says why, and writes what is chosen', async () => {
		const page = await openManual('components/buttons', { width: 1440, height: 900 });
		try {
			const box = page.raw.locator('[data-demo="try-button"]');
			const code = () => box.locator('[data-code] .ln').evaluateAll((all) => all.map((one) => one.textContent!.replace(/^\d+/, '')).join('\n'));
			const red = box.getByRole('switch', { name: 'Quita algo' });
			expect(await red.isDisabled()).toBe(true);
			expect(await box.locator('.panel').innerText()).toContain('Solo en la terciaria');
			await box.getByRole('combobox', { name: 'Jerarquía' }).selectOption({ label: 'Terciaria' });
			await expect.poll(() => red.isEnabled()).toBe(true);
			await red.click();
			await expect.poll(() => box.locator('[data-stage] .t-btn--danger').innerText()).toBe('Quitar');
			await expect.poll(code).toMatch(/<Button variant="text" danger>\s+Quitar\s+<\/Button>/);
		} finally {
			await page.close();
		}
	}, 60000);
});

/** The drawn screens that have no bottom action, by page: a layer over its box, or a screen of its own at the width of the piece. */
const LAYERS = {
	buttons: ['decision-pair-in-a-sheet'],
	sheets: ['medium', 'expanded', 'section']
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
