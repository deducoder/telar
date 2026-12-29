import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

/** The example to try of each piece of the page, and those of the other pages of what is written or chosen. */
const PIECES: Record<string, string[]> = { ...Object.fromEntries(['copy-button', 'field', 'autocomplete', 'date-picker', 'time-picker'].map((page) => [`components/${page}`, [`try-${page}`]])), 'components/inputs': ['try-text-area', 'try-stepper', 'try-editable-list', 'try-upload', 'try-crop-frame', 'try-code-input'] };

describe('the page of Inputs in the manual', () => {
	it.each(Object.keys(PIECES).flatMap((path) => [320, 390, 1280].map((width) => [path, width] as const)))('keeps the box of each example as it is with any option, and what it draws inside it, in %s at %i wide', async (path, width) => {
		const page = await openManual(path, { width, height: 900, touch: width < 720 });
		try {
			for (const id of PIECES[path]) {
				const demo = page.raw.locator(`[data-demo="${id}"]`);
				const stage = demo.locator('[data-stage]');
				await stage.scrollIntoViewIfNeeded();
				const size = () =>
					stage.evaluate(async (box) => {
						// The controls take their place with what they say now
						await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
						const { right, bottom, height } = box.getBoundingClientRect();
						const out = [...box.querySelectorAll('*')].filter((one) => !one.closest('.t-vh, .t-crop, svg, [popover], .t-menu')).filter((one) => one.checkVisibility({ visibilityProperty: true })).map((one) => ({ name: one.className, ...one.getBoundingClientRect().toJSON() }));
						return { height: Math.round(height), whole: Math.round(box.parentElement!.getBoundingClientRect().height), past: out.filter((one) => one.width && (one.right > right + 0.5 || one.bottom > bottom + 0.5)).map((one) => one.name) };
					});
				const first = await size();
				expect(first.past, id).toEqual([]);
				const same = async (what: string) => expect(await size(), `${id}: ${what}`).toEqual(first);
				for (const pick of await demo.getByRole('group', { name: /^Opciones de/ }).getByRole('combobox').all()) {
					if (await pick.isDisabled()) continue;
					const names = await pick.locator('option').allTextContents();
					for (const label of [...names.slice(1), names[0]]) {
						await pick.selectOption({ label });
						await same(label);
					}
				}
				for (const one of await demo.getByRole('group', { name: /^Opciones de/ }).getByRole('switch').all()) {
					if (await one.isDisabled()) continue;
					await one.click();
					await same((await one.getAttribute('aria-label')) ?? (await one.innerText()));
					await one.click();
				}
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 120000);

	it('keeps what a person wrote in a list when they change another control', async () => {
		const page = await openManual('components/inputs', { width: 1280, height: 900 });
		try {
			const list = page.raw.locator('[data-demo="try-editable-list"]');
			const names = () => list.locator('[data-stage] input').evaluateAll((all) => all.map((one) => (one as HTMLInputElement).value));
			await list.locator('[data-stage] input').first().fill('Muy chico');
			await list.locator('[data-stage]').getByRole('button', { name: 'Agregar' }).click();
			await list.getByRole('switch', { name: 'Encabezados' }).click();
			expect(await names()).toEqual(['Muy chico', 'Mediano', 'Grande', '']);
			await list.getByRole('button', { name: 'Reiniciar ejemplo' }).click();
			await expect.poll(names).toEqual(['Chico', 'Mediano', 'Grande']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('has examples that answer: a small stepper that is removed and comes back, and a photo that is removed from its menu', async () => {
		const page = await openManual('components/inputs', { width: 1280, height: 900 });
		try {
			const stepper = page.raw.locator('[data-demo="try-stepper"]');
			await stepper.getByRole('combobox', { name: 'Forma' }).selectOption({ label: 'Chico' });
			await stepper.getByRole('combobox', { name: 'Al abrir' }).selectOption({ label: 'En el mínimo' });
			await stepper.getByRole('switch', { name: 'Se puede quitar' }).click();
			await stepper.getByRole('button', { name: 'Quitar de la lista' }).click();
			await stepper.getByRole('button', { name: 'Volver a ponerlo' }).click();
			await stepper.locator('.t-stepper--small').waitFor();
			// Alone, without its name in sight, it is in the middle
			const off = await stepper.locator('.t-stepper--small').evaluate((one) => {
				const [box, own] = [one.closest('[data-stage]')!.getBoundingClientRect(), one.getBoundingClientRect()];
				return Math.abs((box.left + box.right - own.left - own.right) / 2);
			});
			expect(off).toBeLessThanOrEqual(1);

			const upload = page.raw.locator('[data-demo="try-upload"]');
			await upload.locator('[data-stage]').getByRole('button', { name: 'Cambiar foto' }).click();
			await page.raw.getByRole('menu', { name: 'Cambiar foto' }).getByRole('menuitem', { name: 'Quitar' }).click();
			await upload.locator('[data-stage]').getByRole('button', { name: 'Agregar' }).waitFor();
		} finally {
			await page.close();
		}
	}, 60000);
});
