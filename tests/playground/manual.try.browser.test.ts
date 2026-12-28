import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';
import { fresh, propsOf } from './manual/attempt';
import { attempt } from './manual/docs/select/try-select';

afterAll(closeHarness);

const box = (page: FixturePage) => page.raw.locator('[data-try]');
const code = (page: FixturePage) => box(page).locator('[data-code] .ln').evaluateAll((all) => all.map((one) => one.textContent!.replace(/^\d+/, '')).join('\n'));
const panel = (page: FixturePage) => box(page).getByRole('group', { name: 'Opciones de Select' });

describe('the example of a component that a person tries', () => {
	it.each([[1440, true], [1280, true], [1024, false], [768, false], [390, false]])('is the first thing of its page at %i, with every option as a control', async (width, beside) => {
		const page = await openManual('components/select', { width, height: 900, touch: width === 390 });
		try {
			expect(await page.raw.locator('[data-demo]').first().getAttribute('data-try')).not.toBeNull();
			expect(await panel(page).locator('.t-line').count()).toBe(attempt.picks.length + attempt.toggles.length);
			const [stage, controls] = [(await box(page).locator('[data-stage]').boundingBox())!, (await panel(page).boundingBox())!];
			if (beside) expect(controls.x).toBeGreaterThanOrEqual(stage.x + stage.width);
			else expect(controls.y).toBeGreaterThanOrEqual(stage.y + stage.height);
			// Its code starts open on a computer and closed on a phone
			expect(await box(page).locator('[data-code]').isVisible()).toBe(width >= 720);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			// A name of a control and its value are read whole
			expect(await panel(page).locator('.t-line').evaluateAll((all) => all.filter((one) => one.scrollWidth > one.clientWidth + 1).length)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes its piece and its code together with each control', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900 });
		try {
			const piece = box(page).locator('[data-stage]');
			await expect.poll(() => code(page)).toContain('icon={BELL}');
			const pick = (name: string, label: string) => panel(page).getByRole('combobox', { name, exact: true }).selectOption({ label });
			await pick('Forma', 'Suelta');
			await expect.poll(() => piece.locator('.t-select--compact').count()).toBe(1);
			expect(await code(page)).toMatch(/^ {2}compact$/m);
			await pick('La lista', 'Al centro');
			await expect.poll(() => code(page)).toContain('align="center"');
			expect(await piece.locator('.t-select--center').count()).toBe(1);
			await panel(page).getByRole('switch', { name: 'Grupos' }).click();
			await expect.poll(() => piece.locator('optgroup').count()).toBe(0);
			expect(await code(page)).not.toContain('group:');
			await panel(page).getByRole('switch', { name: 'Desactivado' }).click();
			await expect.poll(() => piece.locator('select').isDisabled()).toBe(true);
			expect(await code(page)).toMatch(/^ {2}disabled$/m);
		} finally {
			await page.close();
		}
	}, 60000);

	it('keeps what a person chose in the piece while the controls change it, and Reiniciar takes everything back', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900 });
		try {
			const piece = box(page).locator('[data-stage] select');
			const before = await code(page).then(async () => { await expect.poll(() => code(page)).toContain('<Select'); return code(page); });
			await piece.selectOption('mail');
			await panel(page).getByRole('switch', { name: 'Opcional' }).click();
			await expect.poll(() => box(page).locator('.t-label-opt').count()).toBe(1);
			expect(await piece.inputValue()).toBe('mail');
			await box(page).getByRole('button', { name: 'Reiniciar ejemplo' }).click();
			await expect.poll(() => code(page)).toBe(before);
			expect(await piece.inputValue()).toBe('');
			expect(await panel(page).getByRole('switch', { name: 'Opcional' }).isChecked()).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);

	it('copies the code of what is chosen now, also with its code closed on a phone', async () => {
		const page = await openManual('components/select', { width: 390, height: 844, touch: true });
		try {
			await page.raw.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void Reflect.set(window, '__copied', text) } }));
			await panel(page).getByRole('switch', { name: 'Opcional' }).click();
			await box(page).getByRole('button', { name: 'Copiar código' }).click();
			await expect.poll(() => page.raw.evaluate(() => Reflect.get(window, '__copied') as string)).toContain('optional="opcional"');
		} finally {
			await page.close();
		}
	}, 60000);

	it('starts with an option of each control that its props are made of', () => {
		expect(propsOf(attempt, fresh(attempt))).toMatchObject({ help: 'Puedes cambiarlo después.', icon: attempt.names!.BELL });
	});
});
