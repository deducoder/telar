import { readFileSync } from 'node:fs';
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

	it.each([['loose, on a computer', true, {}], ['loose, on a phone', true, phone], ['in a field, on a computer', false, {}], ['in a field, on a phone', false, phone]])('cuts before its arrow a value that does not fit: %s', async (_, compact, options) => {
		await open({ ...long, compact }, async (page) => {
			const seen = await page.raw.evaluate(() => {
				const pick = document.querySelector<HTMLSelectElement>('#pick')!;
				const [box, arrow] = [pick.getBoundingClientRect(), document.querySelector('.t-select-down')!.getBoundingClientRect()];
				const text = pick.querySelector('button span') ?? pick;
				return { inside: box.right <= document.querySelector('form')!.getBoundingClientRect().right + 1, free: box.right - parseFloat(getComputedStyle(pick).paddingRight) <= arrow.left, how: getComputedStyle(text).textOverflow };
			});
			expect(seen).toEqual({ inside: true, free: true, how: 'ellipsis' });
		}, { ...options, props: { wide: '240' } });
	});

	it.each([['loose', true], ['in a field', false]])('says the whole name in its list, %s', async (_, compact) => {
		await open({ ...long, compact }, async (page) => {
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

describe('a loose Select with an error in high contrast', () => {
	it('has an outline that the one without it does not', async () => {
		for (const [error, style] of [['No se guardó.', 'solid'], [undefined, 'none']] as const) {
			await open({ error }, async (page) => {
				await page.raw.emulateMedia({ forcedColors: 'active' });
				expect((await page.style('#pick', ['outline-style']))['outline-style']).toBe(style);
			});
		}
	});
});

describe('a loose Select on an iPhone', () => {
	// Safari moves the whole page closer when a control with a smaller text takes the focus. No browser of a test says it is one
	it('has a text of 16', () => {
		const css = readFileSync(new URL('../../../styles/telar.css', import.meta.url), 'utf8');
		expect(css).toContain('@supports (-webkit-touch-callout:none){.t-select--compact>select{font-size:16px}}');
	});
});

describe('where the list of a loose Select goes', () => {
	/** Where the list and what opens it start and end, once it is still. Its rows are 9 inside it. */
	async function sides(page: FixturePage) {
		await page.raw.click('#pick');
		await page.raw.waitForFunction(() => !!document.querySelector<HTMLOptionElement>('#pick option')!.offsetHeight && getComputedStyle(document.querySelector('#pick')!, '::picker(select)').opacity === '1');
		return page.raw.evaluate(() => {
			const [box, row] = [document.querySelector('#pick')!, document.querySelector('#pick option')!].map((one) => one.getBoundingClientRect());
			return { left: Math.round(box.left), right: Math.round(box.right), middle: (box.left + box.right) / 2, list: { left: Math.round(row.left - 9), right: Math.round(row.right + 9), middle: (row.left + row.right) / 2 }, wide: document.documentElement.clientWidth };
		});
	}
	const near = (one: number, other: number) => expect(Math.abs(one - other)).toBeLessThanOrEqual(1);
	const wide = { width: 1280, height: 760 };

	it('starts where it does', async () => {
		await open({}, async (page) => {
			const { left, list } = await sides(page);
			near(list.left, left);
		}, { ...wide, props: { left: '500' } });
	});

	it('ends where it does in a row, which has it at its end', async () => {
		await open({}, async (page) => {
			const { right, list } = await sides(page);
			near(list.right, right);
			near(right, (await page.rect('#row')).right - 8);
		}, { ...wide, props: { left: '500', place: 'row' } });
	});

	it.each(['start', 'center', 'end'] as const)('goes to the %s when the product asks for it, also in a row', async (align) => {
		for (const place of ['field', 'row']) {
			await open({ align }, async (page) => {
				const { left, right, middle, list } = await sides(page);
				if (align === 'start') near(list.left, left);
				if (align === 'center') near(list.middle, middle);
				if (align === 'end') near(list.right, right);
			}, { ...wide, props: { left: '500', place } });
		}
	});

	it.each([
		['at the start', '0', 'end'],
		['at the start', '0', 'center'],
		['at the end', '900', 'start'],
		['at the end', '900', 'center'],
		['in the middle', '100', 'start'],
		['in the middle', '100', 'end']
	] as const)('is never closer than 16 to the side of the window: %s, %s px in, asked for %s', async (_, left, align) => {
		// The page has 16 at each side, and the box of the form ends there: a loose one at the end hangs from its right
		await open({ align }, async (page) => {
			if (left === '900') await page.raw.evaluate(() => { document.querySelector<HTMLElement>('.t-select')!.style.marginLeft = 'auto'; document.querySelector('form')!.style.width = '100%'; });
			const { list, wide } = await sides(page);
			expect(list.left).toBeGreaterThanOrEqual(16);
			expect(list.right).toBeLessThanOrEqual(wide - 16);
		}, { width: 340, height: 760, props: { left: left === '900' ? '0' : left } });
	});
});

describe('the ring of a loose Select', () => {
	const ring = (page: FixturePage) => page.raw.evaluate(() => getComputedStyle(document.querySelector('#pick')!).outlineStyle);
	const listed = (page: FixturePage) => page.raw.evaluate(() => document.querySelector('#pick')!.matches(':open'));

	it('is not on it after a finger chooses or closes its list', async () => {
		await open({}, async (page) => {
			await page.raw.tap('#pick');
			await expect.poll(() => listed(page)).toBe(true);
			expect(await ring(page)).toBe('none');
			await page.raw.locator('#pick option:not([hidden])').nth(1).tap();
			await expect.poll(() => listed(page)).toBe(false);
			// It keeps the focus, for who goes on with a keyboard
			expect([await ring(page), await page.raw.evaluate(() => document.activeElement!.id)]).toEqual(['none', 'pick']);
			await page.raw.tap('#pick');
			await expect.poll(() => listed(page)).toBe(true);
			await page.raw.touchscreen.tap(380, 740);
			await expect.poll(() => listed(page)).toBe(false);
			expect(await ring(page)).toBe('none');
		}, phone);
	});

	it('is on it when it is opened, gone through and closed with the keyboard, also after a finger', async () => {
		await open({}, async (page) => {
			await page.raw.tap('#pick');
			await expect.poll(() => listed(page)).toBe(true);
			await page.raw.locator('#pick option:not([hidden])').first().tap();
			await expect.poll(() => listed(page)).toBe(false);
			await page.raw.keyboard.press('Shift+Tab');
			await page.raw.focus('#pick');
			await page.raw.keyboard.press('Space');
			await expect.poll(() => listed(page)).toBe(true);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => listed(page)).toBe(false);
			expect(await ring(page)).toBe('solid');
		}, phone);
	});

	it('is on it when the keyboard reaches it after a finger that only passed over it', async () => {
		await open({}, async (page) => {
			// A finger that starts to scroll on it presses it, and never gives it the focus
			await page.raw.dispatchEvent('#pick', 'pointerdown', { pointerType: 'touch', bubbles: true });
			await page.raw.dispatchEvent('#pick', 'pointercancel', { pointerType: 'touch', bubbles: true });
			for (let i = 0; i < 9 && (await page.raw.evaluate(() => document.activeElement!.id)) !== 'pick'; i++) await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('pick');
			expect(await ring(page)).toBe('solid');
		}, phone);
	});

	it('is not on it where the list is the one of the browser, which takes the focus of a finger as the one of a keyboard', async () => {
		await open({}, async (page) => {
			await page.raw.keyboard.press('Tab');
			await page.raw.focus('#pick');
			expect(await ring(page)).toBe('solid');
			await page.raw.dispatchEvent('#pick', 'pointerdown', { pointerType: 'touch', bubbles: true });
			await expect.poll(() => ring(page)).toBe('none');
		}, phone);
	});
});
