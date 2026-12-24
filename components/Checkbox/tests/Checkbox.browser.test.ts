import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import CheckboxFormFixture from '../../../tests/browser/fixtures/CheckboxFormFixture.svelte';
import { behaviorThemes, closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

describe('Checkbox in a form', () => {
	it('is sent with its name and its value while it is marked, and nothing while it is not or cannot be touched', async () => {
		const page = await openFixture('CheckboxFormFixture');
		try {
			const sent = () => page.evaluate<string>(`JSON.stringify([...new FormData(document.getElementById('form'))])`);
			expect(await sent()).toBe('[["factura","on"]]');
			await page.raw.locator('#terms').check();
			await page.raw.getByText('Quiero recibir').click();
			expect(await sent()).toBe('[["terminos","si"]]');
			expect(await page.raw.textContent('#value')).toBe('false true');
		} finally {
			await page.close();
		}
	});

	it('is marked and sent without JavaScript too', async () => {
		const { body } = render(CheckboxFormFixture);
		expect(await sentWithoutScript(body, (page) => page.getByText('Guardar mis datos').click())).toEqual([['factura', 'on'], ['guardar', 'on']]);
	});

	it('opens a link of its text without marking it', async () => {
		const page = await openFixture('CheckboxFormFixture');
		try {
			await page.raw.click('#link');
			expect(await page.evaluate<string>('location.hash')).toBe('#terms');
			expect(await page.raw.locator('#terms').isChecked()).toBe(false);
			expect(await page.raw.getByRole('checkbox', { name: 'Acepto los términos y el aviso de privacidad.', exact: true }).count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

for (const theme of behaviorThemes) {
	describe(`the error of a Checkbox (${theme})`, () => {
		it('goes 8 under its line, in the tone of an error, with the border of its check', async () => {
			const page = await openFixture('CheckboxFormFixture', { theme, props: { submitted: '1' } });
			try {
				const field = '.t-field:has(#terms)';
				const danger = (await page.style(`${field} .t-help--error`, ['color'])).color;
				expect((await page.style('#terms', ['borderTopColor'])).borderTopColor).toBe(danger);
				const [line, says] = [await page.rect(`${field} > .t-checkline`), await page.rect(`${field} .t-help--error`)];
				expect(says.top - line.bottom).toBe(8);
			} finally {
				await page.close();
			}
		});
	});
}
