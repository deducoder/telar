// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import AutocompleteFormFixture from '../../../tests/browser/fixtures/AutocompleteFormFixture.svelte';
import Autocomplete from '../Autocomplete.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

const props = {
	id: 'city',
	label: 'Ciudad',
	name: 'city',
	placeholder: 'Busca una ciudad',
	options: ['Campeche', 'Comitán', 'Guadalajara'].map((label) => ({ value: label.toLowerCase(), label })),
	emptyLabel: (text: string) => `No hay ciudades con «${text}».`,
	countLabel: (count: number) => `${count} ciudades`,
	clearLabel: 'Quitar la ciudad'
};

describe('Autocomplete drawn by the server', () => {
	it('is the list of the browser without a script: it chooses and sends one value, once', async () => {
		const { body } = render(AutocompleteFormFixture, { props: { value: 'Comitán' } });
		const sent = await sentWithoutScript(body, async (page) => {
			expect(await page.getByRole('combobox', { name: 'Ciudad' }).count()).toBe(1);
			expect(await page.inputValue('select')).toBe('Comitán');
			await page.selectOption('select', { label: 'Guadalajara' });
		});
		expect(sent).toEqual([['city', 'Guadalajara']]);
	});

	it('has the name of what is chosen and is not among its options, and can be left with none', () => {
		const { body } = render(Autocomplete, { props: { ...props, value: 'tuxtla', valueLabel: 'Tuxtla Gutiérrez', required: true } });
		const select = body.match(/<select[\s\S]*<\/select>/)![0].replace(/<!--.*?-->/g, '');
		expect(select).toMatch(/<select[^>]* required/);
		expect(select).toContain('<option value="">Busca una ciudad</option>');
		expect(select).toMatch(/<option value="tuxtla" selected[^>]*>Tuxtla Gutiérrez<\/option>/);
		expect(body.match(/name="city"/g)).toHaveLength(1);
		expect(body.match(/ required/g)).toHaveLength(1);
	});

	it('says its error without a script as the field does with one, and none before there is one', () => {
		const { body } = render(Autocomplete, { props: { ...props, required: true, submitted: true, error: 'Elige una ciudad.' } });
		const select = body.match(/<select[^>]*>/)![0];
		const attribute = (name: string) => select.match(new RegExp(` ${name}="([^"]*)"`))?.[1];
		expect([attribute('class')?.split(' ').includes('is-error'), attribute('aria-invalid')]).toEqual([true, 'true']);
		expect(body).toMatch(new RegExp(`id="${attribute('aria-describedby')}"[^>]*>[\\s\\S]*Elige una ciudad\\.`));
		const quiet = render(Autocomplete, { props: { ...props, required: true, error: 'Elige una ciudad.' } }).body.match(/<select[^>]*>/)![0];
		expect(quiet).not.toMatch(/is-error|aria-invalid/);
		// What the product says of it on its own, as the field does
		expect(render(Autocomplete, { props: { ...props, 'aria-invalid': 'true' } }).body.match(/<select[^>]*>/)![0]).toContain('aria-invalid="true"');
	});

	it.each(['light', 'dark'])('has the border of a field with an error without a script, and its arrow as the magnifier: %s', async (theme) => {
		const { body } = render(Autocomplete, { props: { ...props, required: true, submitted: true, error: 'Elige una ciudad.' } });
		const page = `<div class="telar" data-theme="${theme}"><form method="post">${body}<button type="submit">Enviar</button></form><input class="t-input is-error" id="error"></div>`;
		await sentWithoutScript(page, async (page) => {
			const drawn = await page.locator('select').evaluate((field) => {
				const [box, icon] = [field.parentElement!, field.parentElement!.querySelector(':scope > svg')!];
				const arrow = getComputedStyle(box, '::after');
				return { border: getComputedStyle(field).borderColor, wanted: getComputedStyle(document.querySelector('#error')!).borderColor, arrow: [arrow.backgroundColor, arrow.right, arrow.top], icon: [getComputedStyle(icon).color, '16px', '14px'] };
			});
			expect([drawn.border, drawn.arrow]).toEqual([drawn.wanted, drawn.icon]);
			await page.selectOption('select', { label: 'Comitán' });
		});
	});

	it('sends nothing without a script when it is off, and goes with the form it names', async () => {
		const given = { ...props, value: 'comitán' };
		const send = '<button type="submit">Enviar</button>';
		const off = `<form method="post">${render(Autocomplete, { props: { ...given, disabled: true } }).body}${send}</form>`;
		expect(await sentWithoutScript(off, async () => {})).toEqual([]);
		const apart = `${render(Autocomplete, { props: { ...given, form: 'order' } }).body}<form id="order" method="post">${send}</form>`;
		expect(await sentWithoutScript(apart, async () => {})).toEqual([['city', 'comitán']]);
	});

	it('takes over what the server drew when it runs, without drawing it again', async () => {
		const { body } = render(Autocomplete, { props: { ...props, value: 'comitán' } });
		const page = await openFixture('AutocompleteHydrateFixture');
		try {
			await page.raw.evaluate((body) => (window as unknown as { hydrated: (body: string) => void }).hydrated(body), body);
			await page.quiet();
			expect(await page.raw.evaluate(() => (window as unknown as { says: () => unknown }).says())).toEqual({ same: true, warned: [], selects: 0, sent: [['city', 'comitán']] });
		} finally {
			await page.close();
		}
	});
});
