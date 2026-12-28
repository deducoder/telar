import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const ICON = 'M200-440v-80h560v80H200Z';
/** Options with all they can have. */
const full = [
	{ value: 'cash', label: 'Efectivo', icon: ICON, detail: 'Al recibir', group: 'En persona' },
	{ value: 'terminal', label: 'Terminal', icon: ICON, group: 'En persona' },
	{ value: 'card', label: 'Tarjeta', icon: ICON, detail: 'Crédito o débito', group: 'En línea' },
	{ value: 'transfer', label: 'Transferencia', icon: ICON, detail: 'No disponible hoy', disabled: true, group: 'En línea' }
];

async function open(given: object, act: (page: FixturePage) => Promise<void>, options: OpenOptions = {}) {
	const page = await openFixture('SelectFixture', { ...options, props: { given: JSON.stringify(given), ...options.props } });
	try {
		await act(page);
	} finally {
		await page.close();
	}
}

/** Opens its list and waits for it to be still. Only the list of Telar gives a size to its rows. */
async function unfold(page: FixturePage) {
	await page.raw.click('#pick');
	await page.raw.waitForFunction(() => [...document.querySelectorAll<HTMLOptionElement>('#pick option')].some((one) => one.offsetHeight) && getComputedStyle(document.querySelector('#pick')!, '::picker(select)').opacity === '1');
}
/** What is seen of the list: its rows, with their lines and what they have. */
const rows = (page: FixturePage) =>
	page.raw.locator('#pick option').evaluateAll((all) =>
		all
			.filter((one) => (one as HTMLElement).offsetHeight)
			.map((one) => {
				const { left, right, top, bottom } = one.getBoundingClientRect();
				return { text: [...one.querySelectorAll('span')].map((text) => [text.firstChild!.textContent, ...[...text.querySelectorAll('small')].map((line) => line.textContent)].join(' / ')).join(), icon: !!one.querySelector('svg'), off: (one as HTMLOptionElement).disabled, left, right, top, bottom };
			})
	);
const drawn = (page: FixturePage) => page.raw.evaluate(() => { const at = getComputedStyle(document.querySelector('#pick')!, '::picker(select)'); return { appearance: at.appearance, fade: at.maskImage, bar: at.scrollbarWidth }; });

describe('the list of Select on a computer', () => {
	it('is the one of Telar, with the icon, the second line and the reason of each option', async () => {
		await open({ options: full }, async (page) => {
			await unfold(page);
			expect((await rows(page)).map(({ text, icon, off }) => [text, icon, off])).toEqual([['Efectivo / Al recibir', true, false], ['Terminal', true, false], ['Tarjeta / Crédito o débito', true, false], ['Transferencia / No disponible hoy', true, true]]);
			expect(await drawn(page)).toMatchObject({ appearance: 'base-select', fade: 'none', bar: 'none' });
		});
	});

	it('has the name of each group at the start, over its options', async () => {
		await open({ options: full }, async (page) => {
			await unfold(page);
			const groups = await page.raw.locator('#pick legend').evaluateAll((all) => all.map((one) => { const text = document.createRange(); text.selectNodeContents(one); return [one.textContent, Math.round(text.getBoundingClientRect().left - one.parentElement!.querySelector('option')!.getBoundingClientRect().left)]; }));
			expect(groups).toEqual([['En persona', 12], ['En línea', 12]]);
		});
	});

	it('chooses with a click, closes, and says closed only the name of the option', async () => {
		await open({ options: full }, async (page) => {
			await unfold(page);
			await page.raw.locator('#pick option', { hasText: 'Tarjeta' }).click();
			await expect.poll(() => page.raw.textContent('#value')).toBe('"card"');
			expect(await page.raw.locator('#pick > button').textContent()).toBe('Tarjeta');
			await expect.poll(() => rows(page)).toEqual([]);
		});
	});

	it('does not choose an option that is off', async () => {
		await open({ options: full }, async (page) => {
			await unfold(page);
			await page.raw.locator('#pick option', { hasText: 'Transferencia' }).click({ force: true });
			expect(await page.raw.textContent('#value')).toBe('null');
		});
	});

	it('does not say its error while its list is open, only once it is left', async () => {
		await open({ error: 'Elige cómo vas a pagar.' }, async (page) => {
			await unfold(page);
			expect(await page.raw.locator('.t-help--error').count()).toBe(0);
			await page.raw.keyboard.press('Escape');
			await page.raw.focus('#send');
			await expect.poll(() => page.raw.locator('.t-help--error').count()).toBe(1);
		});
	});

	it('is the one of the browser, with the names, where the browser cannot draw the one of Telar', async () => {
		const without = { prepare: (page: { addInitScript: (fn: () => void) => Promise<unknown> }) => page.addInitScript(() => { const own = CSS.supports.bind(CSS) as (...all: string[]) => boolean; CSS.supports = ((...all: string[]) => !all.join().includes('base-select') && own(...all)) as typeof CSS.supports; }).then(() => {}) };
		await open({ options: full }, async (page) => {
			expect(await page.raw.locator('#pick option:not([hidden])').allTextContents()).toEqual(['Efectivo', 'Terminal', 'Tarjeta', 'Transferencia · No disponible hoy']);
			expect(await page.raw.locator('#pick :is(button, legend, svg)').count()).toBe(0);
		}, without as OpenOptions);
	});
});

describe('the list of Select on a phone', () => {
	const phone = { width: 390, height: 760, touch: true };

	it('is the one of the phone while its options are only names', async () => {
		await open({ options: full.map(({ value, label, group }) => ({ value, label, group })) }, async (page) => {
			expect((await drawn(page)).appearance).not.toBe('base-select');
			expect(await page.raw.locator('#pick :is(button, legend, svg)').count()).toBe(0);
		}, phone);
	});

	it.each([['an icon', { icon: ICON }], ['a second line', { detail: 'Al recibir' }]])('is the one of Telar when an option has %s', async (_, more) => {
		await open({ options: [{ value: 'cash', label: 'Efectivo', ...more }, { value: 'card', label: 'Tarjeta' }] }, async (page) => {
			await unfold(page);
			expect((await drawn(page)).appearance).toBe('base-select');
			await page.raw.locator('#pick option', { hasText: 'Tarjeta' }).tap();
			await expect.poll(() => page.raw.textContent('#value')).toBe('"card"');
		}, phone);
	});
});
