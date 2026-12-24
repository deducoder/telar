import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import ChoiceFormFixture from '../../../tests/browser/fixtures/ChoiceFormFixture.svelte';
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
