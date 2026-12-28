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
			// Its box is as tall as the piece asks for, not as the window
			if (!beside) expect(stage.height).toBeLessThan(260);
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
			expect(await code(page)).toMatch(/<Select[^>]*\scompact\b/);
			await pick('La lista', 'Al centro');
			await expect.poll(() => code(page)).toContain('align="center"');
			expect(await piece.locator('.t-select--center').count()).toBe(1);
			await panel(page).getByRole('switch', { name: 'Grupos' }).click();
			await expect.poll(() => piece.locator('optgroup').count()).toBe(0);
			expect(await code(page)).not.toContain('group:');
			await panel(page).getByRole('switch', { name: 'Desactivado' }).click();
			await expect.poll(() => piece.locator('select').isDisabled()).toBe(true);
			expect(await code(page)).toMatch(/<Select[^>]*\sdisabled\b/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes what it says with nothing chosen and with no options, and when its error comes out', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900 });
		try {
			const piece = box(page).locator('[data-stage]');
			const flip = (name: string) => panel(page).getByRole('switch', { name }).click();
			const off = (name: string) => panel(page).getByRole('switch', { name }).isDisabled();
			await flip('Texto sin elegir');
			await expect.poll(() => piece.innerText()).toContain('Elige cómo te avisamos');
			expect(await code(page)).toContain('placeholder="Elige cómo te avisamos"');

			// An error waits for the person to leave the field or to send its form: `submitted` is that it was sent
			expect(await off('Enviado')).toBe(true);
			await panel(page).getByRole('combobox', { name: 'Respuesta', exact: true }).selectOption({ label: 'Error' });
			await expect.poll(() => piece.locator('.t-help--error').count()).toBe(1);
			expect(await code(page)).toMatch(/<Select[^>]*\ssubmitted\b/);
			await flip('Enviado');
			await expect.poll(() => piece.locator('.t-help--error').count()).toBe(0);
			expect(await code(page)).toContain('error=');

			await flip('Sin opciones');
			await expect.poll(() => piece.innerText()).toContain('Todavía no hay avisos');
			expect(await piece.locator('optgroup, option:not([value=""])').count()).toBe(0);
			expect(await code(page)).toContain('emptyLabel="Todavía no hay avisos"');
			for (const name of ['Segunda línea', 'Una deshabilitada', 'Grupos', 'Texto sin elegir']) expect(await off(name), name).toBe(true);
			await panel(page).getByRole('combobox', { name: 'Forma', exact: true }).selectOption({ label: 'Suelta' });
			await expect.poll(() => piece.locator('.t-select--compact').innerText()).toContain('Todavía no hay avisos');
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

	it('turns off the control that does not apply and says why, to the eye and to a screen reader', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900 });
		try {
			const pick = (name: string) => panel(page).getByRole('combobox', { name, exact: true });
			const line = (name: string) => panel(page).locator('.t-line').filter({ has: page.raw.getByLabel(name, { exact: true }) });
			const heard = (control: ReturnType<typeof pick>) => control.evaluate((one) => (one.getAttribute('aria-describedby') ?? '').split(' ').map((id) => document.getElementById(id)?.textContent ?? '').join(' '));
			expect(await pick('La lista').isDisabled()).toBe(true);
			expect(await line('La lista').innerText()).toContain('Solo en la suelta');
			expect(await heard(pick('La lista'))).toContain('Solo en la suelta');
			const help = panel(page).getByRole('switch', { name: 'Ayuda' });
			expect([await help.isEnabled(), await help.isChecked()]).toEqual([true, true]);

			await pick('Forma').selectOption({ label: 'Suelta' });
			await expect.poll(() => pick('La lista').isEnabled()).toBe(true);
			expect(await line('La lista').innerText()).not.toContain('Solo en la suelta');
			expect([await help.isDisabled(), await help.isChecked()]).toEqual([true, false]);
			expect(await heard(help)).toContain('Solo en el campo');
			expect(await line('Al abrir').innerText()).toContain('Siempre trae una');
			// Some of its answers do not apply either: they are not there to choose
			expect(await pick('Respuesta').locator('option').allInnerTexts()).toEqual(['Ninguna', 'Error']);
			expect(await code(page)).not.toContain('help=');

			// What was chosen comes back with the form it applies to
			await pick('Forma').selectOption({ label: 'Campo' });
			await expect.poll(() => help.isChecked()).toBe(true);
			expect(await code(page)).toContain('help=');
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the mode of its piece alone, not the one of its frame, until the page changes its own', async () => {
		const page = await openManual('components/select', { width: 1440, height: 900, theme: 'light' });
		try {
			const color = (selector: string) => page.raw.locator(selector).first().evaluate((one) => getComputedStyle(one).backgroundColor);
			const stage = () => color('[data-try] [data-stage]');
			const others = async () => [await color('main'), await page.raw.locator('[data-try]').evaluate((one) => getComputedStyle(one).borderTopColor), await color('[data-try] .t-switch'), await color('[data-try] .t-codeblock')];
			const [light, frame] = [await stage(), await others()];
			const mode = box(page).getByRole('button', { name: 'Cambiar el modo del ejemplo' });
			await mode.click();
			await expect.poll(stage).not.toBe(light);
			const dark = await stage();
			expect(await others()).toEqual(frame);
			expect(await page.raw.locator('html').evaluate((one) => one.style.colorScheme)).toBe('light');
			await mode.click();
			await expect.poll(stage).toBe(light);
			// Reiniciar takes it back too, and so does the button of the page
			await mode.click();
			await box(page).getByRole('button', { name: 'Reiniciar ejemplo' }).click();
			await expect.poll(stage).toBe(light);
			await mode.click();
			await page.raw.locator('header').getByRole('button', { name: 'Usar tema oscuro' }).click();
			await expect.poll(async () => (await color('.telar')) === dark && (await stage()) === dark).toBe(true);
			await mode.click();
			await expect.poll(stage).toBe(light);
		} finally {
			await page.close();
		}
	}, 60000);

	it('starts with an option of each control that its props are made of', () => {
		expect(propsOf(attempt, fresh(attempt))).toMatchObject({ help: 'Puedes cambiarlo después.', icon: attempt.names!.BELL });
	});
});

describe('the example of a component with no props', () => {
	it.each([[1280, 900], [390, 844]])('is its piece, its bar and its code, with no panel, column or section of props, at %i', async (width, height) => {
		const page = await openManual('components/divider', { width, height, touch: width === 390 });
		try {
			expect(await box(page).getByRole('group').count()).toBe(0);
			// The stage is the whole box but for its margin of 12 and the border
			const [whole, stage] = [(await box(page).boundingBox())!, (await box(page).locator('[data-stage]').boundingBox())!];
			expect([stage.x - whole.x, whole.x + whole.width - stage.x - stage.width].map(Math.round)).toEqual([13, 13]);
			expect((await box(page).locator('[data-stage] hr').boundingBox())!.height).toBe(1);
			expect(await box(page).locator('[data-bar] button').count()).toBeGreaterThanOrEqual(3);
			if (width === 390) await box(page).getByRole('button', { name: 'Ver código' }).click();
			await expect.poll(() => code(page)).toContain('<Divider />');
			expect(await page.raw.locator('main h2').evaluateAll((all) => all.map((one) => one.id))).toEqual(['try-it', 'examples', 'which-one', 'rules']);
			expect(await page.raw.locator('.t-toc a').allTextContents()).not.toContain('Props');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
