import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** Opens a loose list with what a product passes to it, does `act` and closes its page. */
async function open(given: object, act: (page: FixturePage) => Promise<void>, options: OpenOptions = {}) {
	const page = await openFixture('SelectFixture', { ...options, props: { given: JSON.stringify({ compact: true, value: 'card', ...given }), ...options.props } });
	try {
		await act(page);
	} finally {
		await page.close();
	}
}
const phone = { width: 390, height: 760, touch: true };
const LONG = 'Transferencia desde cualquier banco del país';
const long = { value: 'long', options: [{ value: 'long', label: LONG }, { value: 'card', label: 'Tarjeta' }] };
const paint = (page: FixturePage) => page.raw.evaluate(() => getComputedStyle(document.querySelector('#pick')!).backgroundColor);
const CLEAR = 'rgba(0, 0, 0, 0)';

describe('the loose form of Select', () => {
	it.each([['on a computer', {}], ['on a phone', phone]])('is 44 high and as wide as its value, with no background at rest, %s', async (_, options) => {
		await open({}, async (page) => {
			const box = await page.rect('#pick');
			expect(box.height).toBeGreaterThanOrEqual(44);
			expect(box.width).toBeLessThan(160);
			expect(await paint(page)).toBe(CLEAR);
		}, options);
	});

	it('takes a background under the pointer, pressed and open', async () => {
		await open({}, async (page) => {
			await page.raw.hover('#pick');
			const over = await paint(page);
			await page.raw.mouse.down();
			const pressed = await paint(page);
			await page.raw.mouse.up();
			await page.raw.waitForFunction(() => document.querySelector('#pick')!.matches(':open'));
			await page.raw.mouse.move(0, 0);
			expect([over, pressed]).not.toContain(CLEAR);
			expect(pressed).not.toBe(over);
			expect(await paint(page)).toBe(pressed);
		});
	});

	it('is found by its name', async () => {
		await open({}, async (page) => expect(await page.raw.getByRole('combobox', { name: 'Forma de pago' }).count()).toBe(1));
	});

	it.each([['on a computer', {}], ['on a phone', phone]])('cuts before its arrow a value that does not fit, %s', async (_, options) => {
		await open({ ...long, id: 'pick' }, async (page) => {
			const seen = await page.raw.evaluate(() => {
				const pick = document.querySelector<HTMLSelectElement>('#pick')!;
				const [box, arrow] = [pick.getBoundingClientRect(), document.querySelector('.t-select-down')!.getBoundingClientRect()];
				const text = pick.querySelector('button span') ?? pick;
				return { inside: box.right <= document.querySelector('form')!.getBoundingClientRect().right + 1, free: box.right - parseFloat(getComputedStyle(pick).paddingRight) <= arrow.left, how: getComputedStyle(text).textOverflow };
			});
			expect(seen).toEqual({ inside: true, free: true, how: 'ellipsis' });
		}, { ...options, props: { wide: '240' } });
	});

	it('says the whole name in its list', async () => {
		await open(long, async (page) => {
			await page.raw.click('#pick');
			await page.raw.waitForFunction(() => !!document.querySelector<HTMLOptionElement>('#pick option')!.offsetHeight);
			expect(await page.raw.locator('#pick option span').first().evaluate((text) => [text.textContent, text.scrollWidth <= text.clientWidth, getComputedStyle(text).textOverflow])).toEqual([LONG, true, 'clip']);
		}, { props: { wide: '240' } });
	});

	it('has the edge of the field while it has an error', async () => {
		await open({ error: 'No se guardó.' }, async (page) => {
			const danger = await page.raw.evaluate(() => { const probe = document.querySelector('.telar')!.appendChild(document.createElement('i')); probe.style.color = 'var(--danger)'; return getComputedStyle(probe).color; });
			expect((await page.style('#pick', ['border-top-color']))['border-top-color']).toBe(danger);
		});
	});
});
