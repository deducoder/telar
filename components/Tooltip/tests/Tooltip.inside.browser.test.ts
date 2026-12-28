import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import TooltipInsideFixture from '../../../tests/browser/fixtures/TooltipInsideFixture.svelte';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The texts a person sees now. */
const seen = (page: FixturePage) => page.raw.evaluate(() => [...document.querySelectorAll<HTMLElement>('.t-tip')].filter((tip) => tip.style.visibility === 'visible').map((tip) => tip.textContent!.trim()));
const shows = (page: FixturePage, ...texts: string[]) => expect.poll(() => seen(page), { timeout: 3000 }).toEqual(texts);
const open = (only: string, options = {}) => openFixture('TooltipInsideFixture', { width: 900, height: 700, props: { only }, ...options });
const over = async (page: FixturePage, selector: string) => {
	const { left, top, width, height } = await page.rect(selector);
	await page.raw.mouse.move(left + width / 2, top + height / 2);
	await page.raw.mouse.move(left + width / 2 + 1, top + height / 2);
};
const byKeyboard = async (page: FixturePage, selector: string) => {
	await page.raw.keyboard.press('Shift');
	await page.raw.focus(selector);
};
const settled = (page: FixturePage) => page.raw.waitForTimeout(700); // fixed wait: another text would show at 500, and nothing says that it will not
/** The texts of the tooltips that describe an element. */
const told = (page: FixturePage, selector: string) =>
	page.raw.evaluate((selector) => {
		const by = document.querySelector(selector)!.getAttribute('aria-describedby')?.split(' ') ?? [];
		return by.map((id) => document.getElementById(id)!).filter((one) => one.matches('.t-tip')).map((one) => one.textContent!.trim());
	}, selector);

describe('a Tooltip inside another one', () => {
	it.each([
		['nested', '#nested .t-btn'],
		['nested-two', '#nested-two .t-btn']
	])('shows only the inner text over its control, both are heard, and the page goes on: %s', async (id, control) => {
		const page = await open(id);
		try {
			expect((await told(page, control)).sort()).toEqual(['Dentro', 'Fuera']);
			await over(page, control);
			await shows(page, 'Dentro');
			await settled(page);
			expect(await seen(page)).toEqual(['Dentro']);
			await page.raw.mouse.move(880, 690);
			await shows(page);
			await byKeyboard(page, control);
			await shows(page, 'Dentro');
		} finally {
			await page.close();
		}
	});

	it('shows the outer text over the rest of what it holds, also when the pointer comes from the inner one', async () => {
		const page = await open('nested-two');
		try {
			await over(page, '#nested-two .t-btn');
			await shows(page, 'Dentro');
			await over(page, '#nested-two div > .t-btn');
			await shows(page, 'Fuera');
			await over(page, '#nested-two .t-btn');
			await shows(page, 'Dentro');
		} finally {
			await page.close();
		}
	});
});

describe('a Tooltip around a piece of Telar', () => {
	const TEXT = 'Lo del periodo';

	// What hears the text, and each control that shows it with the keyboard
	it.each([
		['date', ['.t-date'], ['.t-date', '.t-fieldbtn']],
		['time', ['[role="combobox"]'], ['[role="combobox"]']],
		['range', ['.t-range'], ['.t-date >> nth=0', '.t-date >> nth=1']],
		['upload', ['.t-upload'], ['.t-upload']],
		['stepper', ['[role="group"]'], ['button >> nth=0', 'button >> nth=1']],
		['select', ['select'], ['select']],
		['checkbox', ['input'], ['input']]
	])('describes what takes the focus and shows with the keyboard on any of its controls: %s', async (id, heard, controls) => {
		const page = await open(id);
		try {
			const described = await page.raw.evaluate((id) => {
				const tip = document.querySelector(`#${id} .t-tip`)!.id;
				return [...document.querySelectorAll(`#${id} [aria-describedby~="${tip}"]`)].map((one) => ['.t-date', '[role="combobox"]', '.t-range', '.t-upload', '[role="group"]', 'select', 'input'].filter((it) => one.matches(it)));
			}, id);
			expect(described).toHaveLength(1);
			expect(described[0]).toEqual(expect.arrayContaining(heard));
			for (const control of controls) {
				await page.raw.keyboard.press('Shift');
				await page.raw.locator(`#${id} ${control}`).focus();
				await shows(page, TEXT);
				await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
				await shows(page);
			}
		} finally {
			await page.close();
		}
	});

	it.each([
		['date', '.t-date'],
		['time', '[role="combobox"]']
	])('is quiet while its panel is open, also with the pointer in it: %s', async (id, control) => {
		const page = await open(id);
		try {
			await over(page, `#${id} ${control}`);
			await shows(page, TEXT);
			await page.raw.click(`#${id} ${control}`);
			await page.raw.waitForSelector(`#${id} [role="dialog"]`);
			await shows(page);
			await over(page, `#${id} [role="dialog"]`);
			await settled(page);
			expect(await seen(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});

describe('an IconButton that a Tooltip holds', () => {
	it('shows its own name when the text is of another control, also disabled, and only it', async () => {
		const page = await open('others');
		try {
			for (const [selector, text] of [['.t-btn', 'Lo ven todos'], ['[aria-label="Copiar"]', 'Copiar'], ['[aria-label="Borrar"]', 'Borrar'], ['.t-btn', 'Lo ven todos']]) {
				await over(page, `#others ${selector}`);
				await shows(page, text);
				await settled(page);
				expect(await seen(page)).toEqual([text]);
			}
			await page.raw.mouse.move(880, 690);
			await byKeyboard(page, '#others [aria-label="Copiar"]');
			await shows(page, 'Copiar');
			const [tip, button] = await page.raw.evaluate(() => [[...document.querySelectorAll('.t-tip')].find((one) => one.textContent!.trim() === 'Copiar')!, document.querySelector('[aria-label="Copiar"]')!].map((one) => one.getBoundingClientRect().toJSON() as DOMRect));
			expect(button.top - tip.bottom).toBeCloseTo(8, 0);
			expect(Math.abs((tip.left + tip.right) / 2 - (button.left + button.right) / 2)).toBeLessThan(1);
		} finally {
			await page.close();
		}
	});

	it('shows its own name in a dialog that opens from the control', async () => {
		const page = await open('dialog');
		try {
			await page.raw.click('#dialog .t-btn');
			await still(page.raw, '.t-dialog');
			await over(page, '.t-dialog .t-iconbtn');
			await shows(page, 'Copiar');
			await settled(page);
			expect(await seen(page)).toEqual(['Copiar']);
			await page.raw.mouse.move(20, 690);
			await settled(page);
			expect(await seen(page)).toEqual([]);
			// A focus after a press is not of the keyboard for Safari until a key moves it: the dialog opens with Enter
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForSelector('.t-dialog', { state: 'detached' });
			await byKeyboard(page, '#dialog .t-btn');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForSelector('.t-dialog');
			await still(page.raw, '.t-dialog');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => [document.activeElement!.getAttribute('aria-label'), document.activeElement!.matches(':focus-visible')])).toEqual(['Copiar', true]);
			await shows(page, 'Copiar');
		} finally {
			await page.close();
		}
	});

	it('is woken up from what the server drew with nothing different, the same buttons, and each with its text', async () => {
		const only = 'others icon dialog nested';
		const { body } = render(TooltipInsideFixture, { props: { only } });
		const warned: string[] = [];
		const page = await open(only, {
			prepare: async (page: FixturePage['raw']) => {
				page.on('console', (message) => /hydrat/i.test(message.text()) && warned.push(message.text()));
				await page.addInitScript((body) => {
					Object.assign(window, { __drawn: body });
					new MutationObserver((_, seen) => {
						const drawn = [...document.querySelectorAll('.t-iconbtn')];
						if (drawn.length) seen.disconnect(), Object.assign(window, { __first: drawn });
					}).observe(document, { childList: true, subtree: true });
				}, body);
			}
		});
		try {
			expect(warned).toEqual([]);
			expect(await page.raw.evaluate(() => [...document.querySelectorAll('.t-iconbtn')].every((one, at) => one === (window as unknown as { __first: Element[] }).__first[at]))).toBe(true);
			await byKeyboard(page, '#icon .t-iconbtn');
			await shows(page, 'Lo ven todos');
			await byKeyboard(page, '#others .t-iconbtn');
			await shows(page, 'Copiar');
		} finally {
			await page.close();
		}
	});
});

describe('a Tooltip whose control changes while it is open', () => {
	const becomes = (page: FixturePage, kind: string) => page.raw.evaluate((kind) => (window as unknown as { __kind: (one: string) => void }).__kind(kind), kind);

	it.each(['icon', 'nothing'])('goes with the control that had the focus, and is of the new one: %s', async (kind) => {
		const page = await open('swap');
		try {
			await byKeyboard(page, '#swap .t-btn');
			await shows(page, 'Lo ven todos');
			await becomes(page, kind);
			await shows(page);
			if (kind === 'nothing') await becomes(page, 'button');
			const control = kind === 'icon' ? '#swap .t-iconbtn' : '#swap .t-btn';
			await page.raw.waitForSelector(control);
			expect(await told(page, control)).toEqual(['Lo ven todos']);
			await byKeyboard(page, control);
			await shows(page, 'Lo ven todos');
		} finally {
			await page.close();
		}
	});

	it('goes on over the new control under the pointer', async () => {
		const page = await open('swap');
		try {
			await over(page, '#swap .t-btn');
			await shows(page, 'Lo ven todos');
			await becomes(page, 'icon');
			await over(page, '#swap .t-iconbtn');
			await settled(page);
			expect(await seen(page)).toEqual(['Lo ven todos']);
		} finally {
			await page.close();
		}
	});
});
