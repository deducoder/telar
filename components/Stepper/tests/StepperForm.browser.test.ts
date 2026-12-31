import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import StepperSentFixture from '../../../tests/browser/fixtures/StepperSentFixture.svelte';

afterAll(closeBare);

describe('the number of a stepper in a form', () => {
	it('without JavaScript is sent once: the one typed in a field, also in a range, and the one it had in one with no field', async () => {
		const sent = await sentWithoutScript(render(StepperSentFixture).body, async (page) => {
			await page.getByLabel('Personas').fill('7');
			await page.getByLabel('Hasta').fill('9');
		});
		expect(sent).toEqual([['people', '7'], ['plain', '3'], ['from', '2'], ['to', '9']]);
	});
});
