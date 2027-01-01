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

	type Hydrated = { hydrated: (body: string, given: string, chosen?: string) => void; goesOn: (after: object) => void; says: () => unknown };
	/** What it is once the page has nothing left to do, drawn by the server and taken over. With `after` the person goes on and it is drawn in its other form. */
	const hydrated = async (drawn: object, given: object, chosen?: string, after?: object) => {
		const page = await openFixture('SelectHydrateFixture');
		try {
			await page.raw.evaluate(([body, given, chosen]) => (window as unknown as Hydrated).hydrated(body!, given!, chosen), [draw(drawn), JSON.stringify(given), chosen] as const);
			await page.quiet();
			if (after) {
				await page.raw.evaluate((after) => (window as unknown as Hydrated).goesOn(after), after);
				await page.quiet();
			}
			return await page.raw.evaluate(() => (window as unknown as Hydrated).says());
		} finally {
			await page.close();
		}
	};

	it.each([
		['what was chosen before the page ran', {}, 'transfer', { shown: 'transfer', value: '"transfer"', heard: '["transfer"]' }],
		['another option than the one it came with', { value: 'card' }, 'cash', { shown: 'cash', value: '"cash"', heard: '["cash"]' }],
		['that it was left empty when it is optional', { value: 'card', optional: 'opcional' }, '', { shown: '', value: 'null', heard: '[null]' }],
		['what it came with when nobody chose', { value: 'card' }, undefined, { shown: 'card', value: '"card"', heard: '[]' }],
		['nothing when nobody chose and it came empty', {}, undefined, { shown: '', value: 'null', heard: '[]' }]
	])('keeps %s', async (_, given, chosen, said) => {
		expect(await hydrated(given, given, chosen)).toEqual({ same: true, ...said });
	});

	it('takes what was chosen before the page ran only once, also when it is drawn again in its other form', async () => {
		expect(await hydrated({}, {}, 'transfer', { compact: true })).toMatchObject({ shown: 'cash', value: '"cash"', heard: '["transfer","cash"]' });
	});

	it('keeps the value it came with when what was chosen is no longer among its options', async () => {
		const given = { value: 'card', optional: 'opcional' };
		expect(await hydrated(given, { ...given, options: [{ value: 'cash', label: 'Efectivo' }, { value: 'card', label: 'Tarjeta' }] }, 'transfer')).toMatchObject({ shown: 'card', value: '"card"', heard: '[]' });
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
