import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import ChoiceFieldsFixture from '../../../tests/browser/fixtures/ChoiceFieldsFixture.svelte';
import ChoiceFormFixture from '../../../tests/browser/fixtures/ChoiceFormFixture.svelte';
import ChoiceManyFixture from '../../../tests/browser/fixtures/ChoiceManyFixture.svelte';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

type Page = Awaited<ReturnType<typeof openFixture>>;

/** What the form would send now under a name. */
const sent = (page: Page, name: string) => page.raw.evaluate((name) => new FormData(document.querySelector<HTMLFormElement>('#form')!).getAll(name), name);
/** The value the product holds of each Choice of the form, in their order. */
const held = async (page: Page) => JSON.parse((await page.raw.textContent('#value'))!);
const focused = (page: Page) => page.raw.evaluate(() => (document.activeElement as HTMLInputElement).value);

describe('Choice of one option with the keyboard', () => {
	it('goes with the arrows from one option to the next, past the one that cannot be chosen, and back, choosing it', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('pickup');
			await page.raw.keyboard.press('ArrowDown');
			expect([await focused(page), (await held(page))[0]]).toEqual(['home', 'home']);
			await page.raw.keyboard.press('ArrowUp');
			expect([await focused(page), (await held(page))[0]]).toEqual(['pickup', 'pickup']);
		} finally {
			await page.close();
		}
	});

	it('rings the whole row the arrows reach, and none that a finger or the mouse chooses', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			const rings = () => page.raw.locator('#delivery .t-line').evaluateAll((rows) => rows.map((row) => getComputedStyle(row).boxShadow !== 'none'));
			await page.raw.getByText('A domicilio').click();
			expect(await rings()).toEqual([false, false, false]);
			await page.raw.keyboard.press('ArrowUp');
			expect(await rings()).toEqual([true, false, false]);
		} finally {
			await page.close();
		}
	});

	it('never takes off what is chosen: another tap or Space leaves it', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			await page.raw.getByText('Recoger').click();
			expect((await held(page))[0]).toBe('pickup');
			await page.raw.keyboard.press('Space');
			expect([(await held(page))[0], await sent(page, 'entrega')]).toEqual(['pickup', ['pickup']]);
		} finally {
			await page.close();
		}
	});
});

describe('Choice of one option in a form', () => {
	it('is sent with its name, also without JavaScript', async () => {
		const { body } = render(ChoiceFormFixture);
		const fields = await sentWithoutScript(body, (page) => page.getByText('A domicilio').click());
		expect(fields.filter(([name]) => name === 'entrega')).toEqual([['entrega', 'home']]);
	});

	it('goes back with its form to what it came with, and tells the product', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			const reset = () => page.evaluate(`document.getElementById('form').reset()`);
			await page.raw.getByText('A domicilio').click();
			await reset();
			await expect.poll(async () => [(await held(page))[0], await sent(page, 'entrega')]).toEqual(['pickup', ['pickup']]);
			// Also when nothing had changed
			await reset();
			await page.raw.waitForTimeout(50);
			expect([(await held(page))[0], await sent(page, 'entrega')]).toEqual(['pickup', ['pickup']]);
		} finally {
			await page.close();
		}
	});
});

describe('Choice of several options in a real page', () => {
	it('goes with Tab from one check to the next, past the one that cannot be touched, and marks and unmarks it with Space', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			await page.raw.locator('#notices input[value="mail"]').focus();
			await page.raw.keyboard.press('Space');
			expect((await held(page))[1]).toEqual(['mail', 'visit']);
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('call');
			await page.raw.keyboard.press('Space');
			expect((await held(page))[1]).toEqual(['mail', 'call', 'visit']);
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('visit');
			await page.raw.keyboard.press('Space');
			expect((await held(page))[1]).toEqual(['mail', 'call']);
		} finally {
			await page.close();
		}
	});

	it('sends each one under its name, also without JavaScript', async () => {
		const { body } = render(ChoiceFormFixture);
		const fields = await sentWithoutScript(body, (page) => page.getByText('Correo').click());
		expect(fields.filter(([name]) => name === 'avisos')).toEqual([['avisos', 'mail'], ['avisos', 'visit']]);
	});

	it('goes back with its form to what it came with', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			await page.raw.getByText('Correo').click();
			await page.raw.getByText('Visita').click();
			await page.evaluate(`document.getElementById('form').reset()`);
			await expect.poll(async () => [(await held(page))[1], await sent(page, 'avisos')]).toEqual([['visit'], ['visit']]);
		} finally {
			await page.close();
		}
	});
});

describe('the row that marks every option, in a form', () => {
	it('is read as half marked while only some are', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			expect(await page.raw.locator('#notices .t-group').ariaSnapshot()).toContain('checkbox "Todos" [checked=mixed]');
		} finally {
			await page.close();
		}
	});

	it('is not sent: only the options it marked are', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			await page.raw.getByText('Todos').click();
			expect((await held(page))[1]).toEqual(['mail', 'call', 'visit']);
			const fields = await page.raw.evaluate(() => [...new FormData(document.querySelector<HTMLFormElement>('#form')!)].map(([name, value]) => `${name}=${value}`));
			expect(fields).toEqual(['entrega=pickup', 'avisos=mail', 'avisos=call', 'avisos=visit']);
		} finally {
			await page.close();
		}
	});

	it('goes back with its form to the mark of what it came with', async () => {
		const page = await openFixture('ChoiceFormFixture');
		try {
			const mark = () => page.raw.locator('#notices input').first().evaluate((box: HTMLInputElement) => [box.checked, box.indeterminate]);
			await page.raw.getByText('Todos').click();
			expect(await mark()).toEqual([true, false]);
			await page.evaluate(`document.getElementById('form').reset()`);
			await expect.poll(mark).toEqual([false, true]);
		} finally {
			await page.close();
		}
	});

	it('is not drawn without JavaScript, where it would mark nothing, and leaves no line over the first option', async () => {
		const { body } = render(ChoiceFormFixture);
		await sentWithoutScript(body, async (page) => {
			expect(await page.getByText('Todos').isVisible()).toBe(false);
			const lines = await page.locator('#notices .t-line:visible').evaluateAll((rows) => rows.map((row) => getComputedStyle(row).backgroundImage !== 'none'));
			expect(lines).toEqual([false, true, true, true]);
		});
	});
});

describe('leaving a Choice with an error', () => {
	const wrong = (page: Page) => page.raw.locator('#account .t-help--error').count();

	it('says it on leaving the group with the keyboard, and takes it away when an option is chosen', async () => {
		const page = await openFixture('ChoiceErrorFixture');
		try {
			await page.raw.focus('#before');
			await page.raw.keyboard.press('Tab');
			expect(await wrong(page)).toBe(0);
			await page.raw.keyboard.press('Tab');
			expect(await wrong(page)).toBe(1);
			await page.raw.getByText('Persona').click();
			expect(await wrong(page)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('does not take the click from the button under it that is pressed to leave', async () => {
		const page = await openFixture('ChoiceErrorFixture');
		try {
			await page.raw.focus('#account input');
			const button = await page.rect('#after');
			// The top edge of the button: the error would move it from under the pointer
			await page.raw.mouse.click(button.left + 20, button.top + 3);
			await expect.poll(() => wrong(page)).toBe(1);
			expect(await page.raw.textContent('#count')).toBe('1');
		} finally {
			await page.close();
		}
	});
});

describe('a Choice of more than six options in a real page', () => {
	const PHONE = { width: 390, height: 844, touch: true };
	const row = (page: Page, id: string) => page.raw.locator(`#${id} button.t-dl-row`);
	const dialog = (page: Page) => page.raw.locator('[role="dialog"]');
	const done = async (page: Page) => {
		await dialog(page).getByRole('button', { name: 'Listo' }).click();
		await dialog(page).waitFor({ state: 'detached' });
	};

	it('opens its sheet with the options, and what is chosen is in its row and in its form at once', async () => {
		const page = await openFixture('ChoiceManyFixture', PHONE);
		try {
			await row(page, 'one').click();
			await dialog(page).getByRole('radiogroup', { name: 'Estado' }).waitFor();
			expect(await dialog(page).locator('.t-line').count()).toBe(9);
			expect(await dialog(page).getByRole('radio', { name: 'Dos' }).isChecked()).toBe(true);
			await dialog(page).getByText('Cinco').click();
			expect([(await held(page))[0], await sent(page, 'estado')]).toEqual(['v5', ['v5']]);
			await done(page);
			expect((await row(page, 'one').textContent())!.trim()).toBe('Cinco');
			expect(await page.raw.textContent('#sends')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('takes several in its sheet, with the row that marks them all, and sends only the ones that can be touched', async () => {
		const page = await openFixture('ChoiceManyFixture', PHONE);
		try {
			expect(await sent(page, 'zonas')).toEqual(['v1', 'v3']);
			await row(page, 'several').click();
			await dialog(page).getByText('Todas').click();
			expect((await held(page))[1]).toHaveLength(9);
			expect(await sent(page, 'zonas')).toHaveLength(8);
			await dialog(page).getByText('Todas').click();
			expect([(await held(page))[1], await sent(page, 'zonas')]).toEqual([['v9'], []]);
		} finally {
			await page.close();
		}
	});

	it('sends without JavaScript what it came with', async () => {
		const { body } = render(ChoiceManyFixture);
		expect(await sentWithoutScript(body, async () => {})).toEqual([['estado', 'v2'], ['zonas', 'v1'], ['zonas', 'v3']]);
	});

	it('does not say its error for opening its sheet, but on closing it with nothing chosen, and choosing takes it away', async () => {
		const page = await openFixture('ChoiceManyFixture', { width: 390, height: 844 });
		try {
			const wrong = () => page.raw.locator('#missing .t-help--error').count();
			await row(page, 'missing').focus();
			await page.raw.keyboard.press('Enter');
			await dialog(page).waitFor();
			expect(await wrong()).toBe(0);
			await done(page);
			expect(await wrong()).toBe(1);
			expect(await page.raw.locator('#missing .t-group.is-error').count()).toBe(1);
			await row(page, 'missing').click();
			await dialog(page).getByText('Cuatro').click();
			await done(page);
			expect([await wrong(), (await held(page))[2]]).toEqual([0, 'v4']);
		} finally {
			await page.close();
		}
	});

	it('goes back with its form to what it came with, and says its error when it is sent', async () => {
		const page = await openFixture('ChoiceManyFixture', PHONE);
		try {
			await row(page, 'one').click();
			await dialog(page).getByText('Cinco').click();
			await done(page);
			await page.raw.click('#send');
			await expect.poll(() => page.raw.locator('#missing .t-help--error').count()).toBe(1);
			await page.evaluate(`document.getElementById('form').reset()`);
			await expect.poll(async () => [(await held(page))[0], await sent(page, 'estado'), await page.raw.locator('#missing .t-help--error').count()]).toEqual(['v2', ['v2'], 0]);
		} finally {
			await page.close();
		}
	});
});

describe('where a Choice of more than six options opens them', () => {
	const row = (page: Page, id: string) => page.raw.locator(`#${id} button.t-dl-row`);
	const sheet = (page: Page) => page.raw.locator('.t-sheet[role="dialog"]');
	const dialog = (page: Page) => page.raw.locator('.t-dialog[role="dialog"]');
	const names = (page: Page) => page.raw.locator('[role="dialog"] button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim()));

	it.each([390, 599])('is a sheet at %s, with the close, its name and the check in its head', async (width) => {
		const page = await openFixture('ChoiceManyFixture', { width, height: 844, touch: true });
		try {
			await row(page, 'one').click();
			await sheet(page).getByRole('heading', { name: 'Estado' }).waitFor();
			await page.settled();
			expect([await dialog(page).count(), await names(page)]).toEqual([0, ['Cerrar', 'Listo']]);
			const [head, name] = [await page.rect('.t-sheet-header'), await page.rect('.t-sheet-header h4')];
			expect(Math.abs((name.left + name.right) / 2 - (head.left + head.right) / 2)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it.each([600, 800, 1280])('is a dialog at %s, with its name and the close over the options and one button under them', async (width) => {
		const page = await openFixture('ChoiceManyFixture', { width, height: 800 });
		try {
			await row(page, 'one').click();
			await dialog(page).getByRole('radiogroup', { name: 'Estado' }).waitFor();
			await page.settled();
			expect([await sheet(page).count(), await names(page)]).toEqual([0, ['Cerrar', 'Listo']]);
			const [name, close, group, done, box] = [await page.rect('.t-dialog-head h4'), await page.rect('.t-dialog-head button'), await page.rect('.t-dialog-body .t-group'), await page.rect('.t-dialog-foot .t-btn--primary'), await page.rect('.t-dialog')];
			expect([name.bottom < group.top, close.left > name.right - 1, done.top > group.bottom, box.right - done.right]).toEqual([true, true, true, 24]);
		} finally {
			await page.close();
		}
	});

	it('is chosen in the dialog, sent once, and closed with its button, with the close and with Enter, without sending the form of the product', async () => {
		const page = await openFixture('ChoiceManyFixture', { width: 1280, height: 800 });
		const gone = () => dialog(page).waitFor({ state: 'detached' });
		try {
			await row(page, 'one').click();
			await dialog(page).getByText('Cinco').click();
			expect([(await held(page))[0], await sent(page, 'estado')]).toEqual(['v5', ['v5']]);
			await dialog(page).getByRole('button', { name: 'Listo' }).click();
			await gone();
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Cinco');
			await row(page, 'one').click();
			await dialog(page).getByRole('button', { name: 'Cerrar' }).click();
			await gone();
			await row(page, 'one').click();
			await dialog(page).getByRole('radio', { name: 'Cinco' }).focus();
			await page.raw.keyboard.press('Enter');
			await gone();
			expect(await page.raw.textContent('#sends')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('goes on in the other one when the window changes, with what was chosen, and gives the focus back to its row', async () => {
		const page = await openFixture('ChoiceManyFixture', { width: 800, height: 800 });
		try {
			await row(page, 'one').click();
			await dialog(page).getByText('Cinco').click();
			await page.raw.setViewportSize({ width: 500, height: 800 });
			await sheet(page).waitFor();
			await dialog(page).waitFor({ state: 'detached' });
			expect(await sheet(page).getByRole('radio', { name: 'Cinco' }).isChecked()).toBe(true);
			await sheet(page).getByRole('button', { name: 'Listo' }).click();
			await sheet(page).waitFor({ state: 'detached' });
			expect(await page.raw.evaluate(() => document.activeElement!.textContent!.trim())).toBe('Cinco');
		} finally {
			await page.close();
		}
	});

	it('is one more section of the sheet it is written in, on a phone, with the arrow that goes back to it', async () => {
		const page = await openFixture('ChoiceInLayerFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.click('#open');
			await page.raw.locator('button.t-dl-row').click();
			await sheet(page).getByText('Cinco').click();
			expect(await sheet(page).count()).toBe(1);
			expect(await page.raw.locator('.t-sheet-head button').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label')))).toEqual(['Regresar', 'Listo']);
			await sheet(page).getByRole('button', { name: 'Regresar' }).click();
			await page.raw.locator('#task').waitFor();
			await expect.poll(() => sheet(page).locator('button.t-dl-row').textContent()).toContain('Cinco');
		} finally {
			await page.close();
		}
	});

	it('is over the dialog it is written in, and Escape closes only the list', async () => {
		const page = await openFixture('ChoiceInLayerFixture', { width: 1280, height: 800, props: { surface: 'dialog' } });
		try {
			await page.raw.click('#open');
			await page.raw.locator('button.t-dl-row').click();
			await dialog(page).getByText('Cinco').click();
			expect(await dialog(page).count()).toBe(2);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => dialog(page).count()).toBe(1);
			expect([await page.raw.locator('#task').isVisible(), await page.raw.textContent('#value')]).toEqual([true, 'v5']);
		} finally {
			await page.close();
		}
	});
});

describe('the fields of an option of a Choice in a real page', () => {
	const room = (page: Page, name: string) => page.raw.locator(`.t-line-fields:has([name="${name}"])`).evaluate((one) => (getComputedStyle(one).visibility === 'hidden' ? 0 : one.getBoundingClientRect().height));
	const reset = (page: Page) => page.evaluate(`document.getElementById('form').reset()`);

	it('open under its row when it is chosen, inside the group, and close the ones of the other, that are not sent', async () => {
		const page = await openFixture('ChoiceFieldsFixture');
		try {
			expect([await room(page, 'numero') > 80, await room(page, 'clabe')]).toEqual([true, 0]);
			await page.raw.locator('#pay').getByText('Transferencia', { exact: true }).click();
			await page.settled();
			expect([await room(page, 'numero'), await room(page, 'clabe') > 80]).toEqual([0, true]);
			expect([await sent(page, 'pago'), await sent(page, 'numero'), await sent(page, 'guardar'), await sent(page, 'clabe')]).toEqual([['transfer'], [], [], ['0021']]);
			const [group, row, field, next] = [await page.rect('#pay .t-group'), await page.rect('#pay .t-line:has([value="transfer"])'), await page.rect('#pay [name="clabe"]'), await page.rect('#pay .t-line:has([value="cash"])')];
			expect([field.top > row.bottom, field.bottom < next.top, next.bottom < group.bottom]).toEqual([true, true, true]);
		} finally {
			await page.close();
		}
	});

	it('follow the value the product gives and the one its form goes back to', async () => {
		const page = await openFixture('ChoiceFieldsFixture');
		try {
			await page.raw.click('#product');
			await page.settled();
			expect([await room(page, 'clabe') > 80, await sent(page, 'clabe'), await sent(page, 'numero')]).toEqual([true, ['0021'], []]);
			await reset(page);
			// A Field is empty again when its form is reset
			await expect.poll(async () => [(await held(page))[0], await sent(page, 'numero'), await sent(page, 'clabe')]).toEqual(['card', [''], []]);
		} finally {
			await page.close();
		}
	});

	it('leave alone a switch inside them, with the value of an option, when its form is reset', async () => {
		const page = await openFixture('ChoiceFieldsFixture');
		try {
			const saves = page.raw.locator('[name="guardar"]');
			await page.raw.getByText('Guardar la tarjeta').click();
			expect(await saves.isChecked()).toBe(true);
			await reset(page);
			await page.raw.waitForTimeout(50);
			expect(await saves.isChecked()).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('open the ones of each option that is marked, and send none of one that cannot be touched', async () => {
		const page = await openFixture('ChoiceFieldsFixture');
		try {
			expect([await sent(page, 'telefono'), await sent(page, 'comprobante'), await sent(page, 'motivo')]).toEqual([[], [], []]);
			await page.raw.locator('#notices').getByText('Llamada').click();
			await page.settled();
			expect([(await held(page))[1], await sent(page, 'telefono'), await room(page, 'telefono') > 80]).toEqual([['mail', 'call'], ['55 1234 5678'], true]);
		} finally {
			await page.close();
		}
	});

	it('are of the group: going from the option to them does not leave it, and closed they are skipped by the keyboard', async () => {
		const page = await openFixture('ChoiceFieldsFixture');
		try {
			const at = () => page.raw.evaluate(() => (document.activeElement as HTMLInputElement).name);
			const wrong = () => page.raw.locator('#account .t-group.is-error').count();
			await page.raw.focus('#account [value="person"]');
			await page.raw.keyboard.press('Tab');
			expect([await at(), await wrong()]).toEqual(['', 1]);
			await page.raw.locator('#account').getByText('Empresa', { exact: true }).click();
			await page.raw.keyboard.press('Tab');
			expect([await at(), await wrong()]).toEqual(['empresa', 0]);
		} finally {
			await page.close();
		}
	});

	it('put back a checkbox and a switch inside them that came on, when its form is reset', async () => {
		const page = await openFixture('StartsOnFixture');
		const names = ['dentro-casilla', 'dentro-interruptor'];
		try {
			const now = async () => [(await held(page)).slice(2), (await Promise.all(names.map((name) => sent(page, name)))).flat()];
			await reset(page);
			await page.raw.waitForTimeout(50);
			expect(await now()).toEqual([[true, true], ['on', 'on']]);
			for (const name of names) await page.raw.click(`[name="${name}"]`);
			await page.raw.getByText('Efectivo').click();
			await reset(page);
			await page.raw.waitForTimeout(50);
			expect(await now()).toEqual([[true, true], ['on', 'on']]);
		} finally {
			await page.close();
		}
	});

	it('without JavaScript open with their option, can be written, and the closed ones are hidden but sent', async () => {
		const { body } = render(ChoiceFieldsFixture);
		const fields = await sentWithoutScript(body, async (page) => {
			expect(await page.locator('[name="clabe"]').isVisible()).toBe(false);
			await page.locator('#pay').getByText('Transferencia', { exact: true }).click();
			await page.locator('[name="clabe"]').fill('9900');
			await expect.poll(() => page.locator('[name="numero"]').isVisible()).toBe(false);
		});
		expect(fields.filter(([name]) => ['pago', 'numero', 'clabe', 'motivo'].includes(name))).toEqual([['numero', '4111'], ['pago', 'transfer'], ['clabe', '9900']]);
	});
});

for (const theme of behaviorThemes) {
	describe(`the drawing of a Choice (${theme})`, () => {
		it('puts its name 8 over the group and its help 8 under it, with the circle at the right edge of each row', async () => {
			const page = await openFixture('ChoiceFormFixture', { theme });
			try {
				const [name, group, help, row, circle] = [await page.rect('#delivery .t-label'), await page.rect('#delivery .t-group'), await page.rect('#delivery .t-help'), await page.rect('#delivery .t-line'), await page.rect('#delivery .t-radio')];
				expect([group.top - name.bottom, help.top - group.bottom, row.right - circle.right]).toEqual([8, 8, 8]);
			} finally {
				await page.close();
			}
		});
	});
}
