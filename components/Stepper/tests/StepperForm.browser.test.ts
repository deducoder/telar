import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import StepperSentFixture from '../../../tests/browser/fixtures/StepperSentFixture.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

describe('the number of a stepper in a form', () => {
	it('without JavaScript is sent once: the one typed in a field, also in a range, and the one it had in one with no field', async () => {
		const sent = await sentWithoutScript(render(StepperSentFixture).body, async (page) => {
			await page.getByLabel('Personas').fill('7');
			await page.getByLabel('Hasta').fill('9');
		});
		expect(sent).toEqual([['people', '7'], ['plain', '3'], ['from', '2'], ['to', '9']]);
	});

	it('with JavaScript is sent once, and one out of the range does not take the place of the last it had', async () => {
		const page = await openFixture('StepperSentFixture');
		const sent = () => page.evaluate<[string, string][]>(`[...new FormData(document.querySelector('form'))]`);
		try {
			await page.raw.getByLabel('Personas').fill('7');
			await page.raw.getByLabel('Personas').blur();
			expect(await sent()).toEqual([['people', '7'], ['plain', '3'], ['from', '2'], ['to', '8']]);
			await page.raw.getByLabel('Personas').fill('99');
			await page.raw.getByLabel('Personas').blur();
			expect((await sent())[0]).toEqual(['people', '7']);
		} finally {
			await page.close();
		}
	});
});
