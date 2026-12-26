import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import FieldSentFixture from '../../../tests/browser/fixtures/FieldSentFixture.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

describe('the number of a field in a form', () => {
	it('without JavaScript is sent once: the one typed, also in a range, and without format the one nobody changed', async () => {
		const sent = await sentWithoutScript(render(FieldSentFixture).body, async (page) => {
			await page.getByLabel('Monto').fill('900');
			await page.getByLabel('Avance').fill('15');
			await page.getByLabel('Hasta').fill('5000');
		});
		expect(sent).toEqual([['amount', '900'], ['kept', '98000'], ['share', '15'], ['from', '1000'], ['to', '5000']]);
	});

	it('with JavaScript is sent once and without its format, which the field shows', async () => {
		const page = await openFixture('FieldSentFixture');
		try {
			await page.raw.getByLabel('Monto').fill('3400');
			await page.raw.getByLabel('Monto').blur();
			expect(await page.raw.getByLabel('Monto').inputValue()).toBe('3,400.00');
			expect(await page.raw.getByLabel('Meta').inputValue()).toBe('98,000');
			expect(await page.evaluate<[string, string][]>(`[...new FormData(document.querySelector('form'))]`)).toEqual([['amount', '3400'], ['kept', '98000'], ['share', ''], ['from', '1000'], ['to', '2000']]);
		} finally {
			await page.close();
		}
	});

	it('keeps what was typed before JavaScript arrived, and gives its format to the one nobody changed', async () => {
		const page = await openFixture('FieldHydrateFixture');
		try {
			const said = await page.raw.evaluate((body) => (window as unknown as { hydrated: (body: string, typed: string) => Promise<unknown> }).hydrated(body, '900'), render(FieldSentFixture).body);
			expect(said).toEqual({ shown: ['900', '98,000'], same: true, sent: [['amount', '900'], ['kept', '98000'], ['share', ''], ['from', '1000'], ['to', '2000']] });
		} finally {
			await page.close();
		}
	});
});
