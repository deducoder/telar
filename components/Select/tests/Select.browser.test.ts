import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Opens a list with what a product passes to it, does `act` and closes its page. */
async function open(given: object, act: (page: FixturePage) => Promise<void>, options: OpenOptions = {}) {
	const page = await openFixture('SelectFixture', { ...options, props: { given: JSON.stringify(given), ...options.props } });
	try {
		await act(page);
	} finally {
		await page.close();
	}
}
const said = (page: FixturePage, what: 'value' | 'heard' | 'sent') => page.raw.textContent(`#${what}`);
const wrong = (page: FixturePage) => page.raw.locator('.t-help--error').allTextContents();

describe('Select in a form', () => {
	it('sends the value of the option chosen, and nothing while none is', async () => {
		await open({}, async (page) => {
			await page.raw.click('#send');
			await page.raw.selectOption('#pick', 'card');
			await page.raw.click('#send');
			await expect.poll(() => said(page, 'sent')).toBe('[] [["method","card"]]');
		});
	});

	it('is not sent while it is required and empty: it says in its place what is missing, and takes the focus', async () => {
		await open({ required: true }, async (page) => {
			await page.raw.click('#send');
			await expect.poll(async () => (await wrong(page)).join().trim().length).toBeGreaterThan(5);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('pick');
			expect([await said(page, 'sent'), await page.attribute('#pick', 'aria-invalid')]).toEqual(['', 'true']);
			await page.raw.selectOption('#pick', 'cash');
			await expect.poll(() => wrong(page)).toEqual([]);
			await page.raw.click('#send');
			await expect.poll(() => said(page, 'sent')).toBe('[["method","cash"]]');
		});
	});

	it('says what is missing in the words of the product when it gives them', async () => {
		await open({ required: true, error: 'Elige cómo vas a pagar.' }, async (page) => {
			await page.raw.click('#send');
			await expect.poll(() => wrong(page)).toEqual(['Elige cómo vas a pagar.']);
		});
	});

	it.each([['with one', 'cash'], ['with none', null]])('goes back to what it came %s when its form is reset, without telling a choice', async (_, value) => {
		await open({ value, error: 'Elige cómo vas a pagar.' }, async (page) => {
			await page.raw.selectOption('#pick', 'transfer');
			await page.raw.focus('#pick');
			await page.raw.focus('#send');
			await expect.poll(() => wrong(page)).toHaveLength(1);
			await page.raw.click('#reset');
			await expect.poll(() => said(page, 'value')).toBe(JSON.stringify(value));
			expect(await page.raw.inputValue('#pick')).toBe(value ?? '');
			expect(await wrong(page)).toEqual([]);
			expect(await said(page, 'heard')).toBe('["transfer"]');
		});
	});

	it.each([['a computer', {}], ['a phone', { width: 390, height: 760, touch: true }]])('stays with the value the product puts back when it refuses a choice, on %s', async (_, size) => {
		await open({ value: 'cash' }, async (page) => {
			await page.raw.selectOption('#pick', 'card');
			await expect.poll(() => said(page, 'heard')).toBe('["card"]');
			expect([await said(page, 'value'), await page.raw.inputValue('#pick')]).toEqual(['"cash"', 'cash']);
			await page.raw.click('#send');
			await expect.poll(() => said(page, 'sent')).toBe('[["method","cash"]]');
		}, { ...size, props: { refuse: 'cash' } });
	});

	it('chooses an option whose value is an empty text, which is not the same as nothing', async () => {
		const options = [{ value: '', label: 'Todos' }, { value: 'card', label: 'Tarjeta' }];
		for (const optional of [undefined, 'opcional']) {
			await open({ options, optional, compact: !optional, value: 'card' }, async (page) => {
				await page.raw.selectOption('#pick', { label: 'Todos' });
				await expect.poll(() => said(page, 'value')).toBe('""');
				expect(await page.raw.evaluate(() => document.querySelector<HTMLSelectElement>('#pick')!.selectedOptions[0].label.trim())).toBe('Todos');
				expect(await said(page, 'heard')).toBe('[""]');
			});
		}
	});

	it('goes on saying its error when the product refuses a choice and leaves it empty again', async () => {
		await open({}, async (page) => {
			await page.raw.focus('#pick');
			await page.raw.focus('#send');
			await expect.poll(() => wrong(page)).toEqual(['Elige otra.']);
			await page.raw.selectOption('#pick', 'card');
			await expect.poll(() => said(page, 'heard')).toBe('["card"]');
			expect([await said(page, 'value'), await page.raw.inputValue('#pick'), await wrong(page)]).toEqual(['null', '', ['Elige otra.']]);
		}, { props: { refuse: 'nothing' } });
	});

	it.each([['a computer', {}], ['a phone', { width: 390, height: 760, touch: true }]])('stays in the option with an empty text when its options change, on %s', async (_, size) => {
		const options = [{ value: '', label: 'Todos' }, { value: 'card', label: 'Tarjeta' }];
		await open({ options, optional: 'opcional', value: '' }, async (page) => {
			const shown = () => page.raw.evaluate(() => document.querySelector<HTMLSelectElement>('#pick')!.selectedOptions[0].label.trim());
			await page.settled();
			expect(await shown()).toBe('Todos');
			await page.raw.evaluate((options) => (window as unknown as { change: (next: object) => void }).change({ options }), [...options, { value: 'cash', label: 'Efectivo' }]);
			await page.settled();
			expect(await shown()).toBe('Todos');
		}, size);
	});

	it('is sent while it is required with the option with an empty text chosen', async () => {
		await open({ options: [{ value: '', label: 'Todos' }, { value: 'card', label: 'Tarjeta' }], required: true }, async (page) => {
			await page.raw.click('#send');
			await expect.poll(async () => (await wrong(page)).join().trim().length).toBeGreaterThan(5);
			await page.raw.selectOption('#pick', { label: 'Todos' });
			await page.raw.click('#send');
			await expect.poll(() => said(page, 'sent')).toBe('[["method",""]]');
		});
	});

	it('says nothing when the product empties it, as after saving', async () => {
		await open({ value: 'cash' }, async (page) => {
			await page.raw.focus('#pick');
			await page.raw.focus('#send');
			await page.raw.evaluate(() => (window as unknown as { change: (next: object) => void }).change({ value: null, error: 'Elige cómo vas a pagar.' }));
			await expect.poll(() => said(page, 'value')).toBe('null');
			expect(await wrong(page)).toEqual([]);
			await page.raw.focus('#pick');
			await page.raw.focus('#send');
			await expect.poll(() => wrong(page)).toHaveLength(1);
		});
	});

	it('sends the option chosen though it was turned off afterwards', async () => {
		await open({ value: 'card' }, async (page) => {
			await page.raw.evaluate(() => (window as unknown as { change: (next: object) => void }).change({ options: [{ value: 'cash', label: 'Efectivo' }, { value: 'card', label: 'Tarjeta', disabled: true }] }));
			await page.raw.click('#send');
			await expect.poll(() => said(page, 'sent')).toBe('[["method","card"]]');
		});
	});
});
