// @vitest-environment node
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { closeBare, sentWithoutScript } from '../../../tests/browser/bare';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import SelectFixture from '../../../tests/browser/fixtures/SelectFixture.svelte';

afterAll(async () => {
	await closeBare();
	await closeHarness();
});

const draw = (given: object = {}) => render(SelectFixture, { props: { given: JSON.stringify(given) } }).body;

describe('Select drawn by the server', () => {
	it('sends without a script what is chosen, and what it came with', async () => {
		expect(await sentWithoutScript(draw({ value: 'card' }), async () => {})).toEqual([['method', 'card']]);
		const chosen = await sentWithoutScript(draw(), async (page) => {
			expect(await page.getByRole('combobox', { name: 'Forma de pago' }).count()).toBe(1);
			await page.selectOption('#pick', { label: 'Transferencia' });
		});
		expect(chosen).toEqual([['method', 'transfer']]);
	});

	it('is not sent without a script while it is required and nothing is chosen', async () => {
		await sentWithoutScript(draw({ required: true }), async (page) => {
			expect(await page.locator('#pick:invalid').count()).toBe(1);
			await page.selectOption('#pick', { label: 'Efectivo' });
			expect(await page.locator('#pick:invalid').count()).toBe(0);
		});
	});

	it('is taken over as it was drawn when the page runs', async () => {
		const body = draw({ value: 'card' });
		const page = await openFixture('SelectFixture', { props: { given: JSON.stringify({ value: 'card' }) }, prepare: (page) => page.addInitScript((body) => Object.assign(window, { __drawn: body }), body) });
		try {
			expect(await page.raw.locator('#pick').count()).toBe(1);
			expect(await page.raw.inputValue('#pick')).toBe('card');
		} finally {
			await page.close();
		}
	});
});
