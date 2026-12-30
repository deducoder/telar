import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const field = '#city';
const menu = '.t-menu';
const list = '.t-autocomplete-list';
const shown = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap:not(.is-closed)')?.getAnimations({ subtree: true }).length === 0);
const gone = (page: FixturePage) => page.raw.waitForSelector('.t-menu-wrap', { state: 'detached' });
const option = (name: string) => `[role="option"]:has-text("${name}")`;

describe('the list of an Autocomplete', () => {
	it.each([
		[390, 844, true],
		[320, 568, true],
		[768, 1024, true],
		[1280, 800, false]
	])('shows five whole rows at %i by %i, 8 from its field and as wide as it, and moves nothing', async (width, height, touch) => {
		const page = await openFixture('AutocompleteFixture', { width, height, touch });
		try {
			await page.raw.waitForSelector(field);
			const before = await page.rect('#after');
			if (touch) await page.raw.tap(field);
			else await page.raw.click(field);
			await shown(page);
			const [box, panel, rows] = [await page.rect(field), await page.rect(menu), await page.rect(list)];
			expect([panel.top - box.bottom, panel.left - box.left, panel.width - box.width, rows.height]).toEqual([8, 0, 0, 220]);
			expect((await page.rect('#after')).top).toBe(before.top);
		} finally {
			await page.close();
		}
	});

	it('goes over its field when it does not fit under it', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 700, touch: true, props: { top: '500' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			const [box, panel, rows] = [await page.rect(field), await page.rect(menu), await page.rect(list)];
			expect([box.top - panel.bottom, rows.height]).toEqual([8, 220]);
		} finally {
			await page.close();
		}
	});

	it('stays as wide as its field when the window changes', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true, props: { wide: '700' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			const wide = async () => [(await page.rect(field)).width, (await page.rect(menu)).width];
			expect(await wide()).toEqual([358, 358]);
			await page.raw.setViewportSize({ width: 700, height: 844 });
			await expect.poll(wide).toEqual([668, 668]);
		} finally {
			await page.close();
		}
	});

	it('chooses with a tap, keeps the focus in the field and leaves the page once it has gone', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap(field);
			await page.raw.keyboard.type('chamula');
			await shown(page);
			await page.raw.tap(option('San Juan Chamula'));
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['San Juan Chamula', 'San Juan Chamula']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
			// The field is still being written in: a tap on it opens the list again
			await page.raw.tap(field);
			await shown(page);
		} finally {
			await page.close();
		}
	});

	it('does not show when the focus arrives with Tab, and goes when the focus leaves', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 1280, height: 800 });
		try {
			await page.raw.focus('#before');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
			expect(await page.raw.locator('.t-menu-wrap').count()).toBe(0);
			await page.raw.click(field);
			await shown(page);
			await page.raw.mouse.click(900, 700);
			await gone(page);
			expect(await page.raw.evaluate(() => document.activeElement === document.body)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('shows with a press on the name of its field too, and stays there', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap('label[for="city"]');
			await shown(page);
			await page.raw.tap('label[for="city"]');
			await shown(page);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
		} finally {
			await page.close();
		}
	});

	it.each(['sheet', 'panel', 'dialog'])('is whole over the %s that holds its field, and a tap opens it there', async (box) => {
		const page = await openFixture('SheetAutocompleteFixture', box === 'panel' ? { width: 1280, height: 800, props: { box } } : { width: 390, height: 844, touch: true, props: { box } });
		try {
			await page.raw.waitForSelector(field);
			await page.settled();
			if (box === 'panel') await page.raw.click(field);
			else await page.raw.tap(field);
			await shown(page);
			await expect.poll(async () => (await page.rect(menu)).top - (await page.rect(field)).bottom).toBe(8);
			await page.raw.waitForTimeout(400);
			const seen = await page.raw.locator('[role="option"]').evaluateAll((all) => all.slice(0, 5).every((one) => {
				const { left, top, width, height } = one.getBoundingClientRect();
				return one.contains(document.elementFromPoint(left + width / 2, top + height / 2));
			}));
			expect(seen).toBe(true);
			if (box === 'panel') await page.raw.click(option('Comitán'));
			else await page.raw.tap(option('Comitán'));
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#closed')]).toEqual(['Comitán', 'false']);
		} finally {
			await page.close();
		}
	});
});

describe('the option of an Autocomplete that Enter would choose', () => {
	const row = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const list = document.querySelector('.t-autocomplete-list')!.getBoundingClientRect();
			const one = document.querySelector('[role="option"][aria-selected="true"]')!;
			const { top, bottom } = one.getBoundingClientRect();
			return { name: one.textContent, whole: top >= list.top - 0.5 && bottom <= list.bottom + 0.5, at: Math.round((top - list.top) / 44) };
		});

	it('is marked with the gray of what is pointed at, never in blue', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 1280, height: 420 });
		try {
			await page.raw.click(field);
			await shown(page);
			await page.raw.keyboard.press('ArrowDown');
			const colors = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.backgroundColor = 'color-mix(in srgb,var(--text) 6%,transparent)';
				return [document.querySelector('[role="option"][aria-selected="true"]')!, probe].map((one) => getComputedStyle(one).backgroundColor);
			});
			expect(colors[0]).toBe(colors[1]);
		} finally {
			await page.close();
		}
	});

	it('comes whole into the list with the arrows, and the page stays where it is', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 1280, height: 420 });
		try {
			await page.raw.click(field);
			await shown(page);
			for (let times = 0; times < 6; times++) await page.raw.keyboard.press('ArrowDown');
			expect(await row(page)).toEqual({ name: 'San Juan Chamula', whole: true, at: 4 });
			for (let times = 0; times < 3; times++) await page.raw.keyboard.press('ArrowDown');
			expect(await row(page)).toEqual({ name: 'Tuxtla Gutiérrez', whole: true, at: 4 });
			await page.raw.keyboard.press('ArrowDown');
			expect(await row(page)).toEqual({ name: 'Campeche', whole: true, at: 0 });
			expect(await page.raw.evaluate(() => scrollY)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('is the chosen one, in the middle of the list, when the field that has one is pressed again', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 390, height: 844, touch: true, props: { value: 'San Cristóbal de las Casas' } });
		try {
			await page.raw.tap(field);
			await shown(page);
			expect(await row(page)).toEqual({ name: 'San Cristóbal de las Casas', whole: true, at: 2 });
		} finally {
			await page.close();
		}
	});

	it('follows a mouse that moves, and not a list that moves under a still one', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click(field);
			await shown(page);
			const { left, top } = await page.rect(list);
			await page.raw.mouse.move(left + 40, top + 100);
			await page.raw.mouse.move(left + 42, top + 102);
			expect((await row(page)).name).toBe('Comitán');
			await page.raw.keyboard.type('san');
			await page.raw.waitForTimeout(100);
			expect((await row(page)).name).toBe('San Cristóbal de las Casas');
		} finally {
			await page.close();
		}
	});
});

describe('leaving an Autocomplete with something typed', () => {
	const computer = { width: 1280, height: 800 };
	const phone = { width: 390, height: 844, touch: true };
	it.each([
		['Tab', phone, (page: FixturePage) => page.raw.keyboard.press('Tab')],
		['a tap out of it', phone, (page: FixturePage) => page.raw.touchscreen.tap(200, 700)],
		['a click out of it', computer, (page: FixturePage) => page.raw.mouse.click(900, 700)]
	])('goes back to what was chosen with %s, and the list leaves as it was', async (_, size, leave) => {
		const page = await openFixture('AutocompleteFixture', { ...size, props: { value: 'Guadalajara' } });
		try {
			await page.raw.click(field);
			await page.raw.keyboard.type('san');
			await shown(page);
			await page.raw.evaluate(() => {
				const seen = ((window as unknown as { seen: Set<string> }).seen = new Set());
				const wrap = document.querySelector('.t-menu-wrap')!;
				new MutationObserver(() => seen.add([...wrap.querySelectorAll('[role="option"]')].map((one) => one.textContent).join())).observe(wrap, { subtree: true, childList: true, characterData: true, attributes: true });
			});
			await leave(page);
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['Guadalajara', 'Guadalajara']);
			expect(await page.raw.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen])).toEqual(['San Cristóbal de las Casas,San Juan Chamula,San Luis Potosí,San Miguel de Allende']);
		} finally {
			await page.close();
		}
	});

	it.each([
		['a tap on', phone],
		['a click on', computer]
	])('goes back to what was chosen with %s another field, which takes the focus', async (_, size) => {
		const page = await openFixture('AutocompleteFixture', { ...size, props: { value: 'Guadalajara' } });
		try {
			await page.raw.waitForSelector(field);
			// Another field of the same product, where the list does not cover it
			await page.raw.evaluate(() => document.querySelector('#next')!.insertAdjacentHTML('afterend', '<input id="other" aria-label="Otro" style="display:block;margin-top:300px">'));
			await page.raw.click(field);
			await page.raw.keyboard.type('san');
			await shown(page);
			if ('touch' in size) await page.raw.tap('#other');
			else await page.raw.click('#other');
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['Guadalajara', 'Guadalajara']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('other');
		} finally {
			await page.close();
		}
	});
});

describe('an Autocomplete whose options come from a server', () => {
	const give = (page: FixturePage, labels: string[], looking?: string) => page.raw.evaluate(([labels, looking]) => (window as unknown as { give: (labels: string[], looking?: string) => void }).give(labels as string[], looking as string | undefined), [labels, looking] as const);
	const options = (page: FixturePage) => page.raw.locator('.t-menu-wrap:not(.is-closed) [role="option"]').allTextContents();
	const said = (page: FixturePage) => page.raw.locator('.t-menu-wrap:not(.is-closed) .t-autocomplete-none').allTextContents();

	it('says that the product is looking, then shows what it found, and says that there is none only when it says so', async () => {
		const page = await openFixture('AutocompleteSearchFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap(field);
			await page.raw.keyboard.type('gua');
			await give(page, [], 'Buscando ciudades…');
			await shown(page);
			expect([await options(page), await said(page)]).toEqual([[], ['Buscando ciudades…']]);
			expect(await page.raw.locator('.t-autocomplete-none').isVisible()).toBe(true);
			await give(page, ['Guadalajara', 'Guanajuato']);
			await shown(page);
			expect([await options(page), await said(page)]).toEqual([['Guadalajara', 'Guanajuato'], []]);
			await give(page, []);
			expect(await said(page)).toEqual(['No hay ciudades con «gua».']);
		} finally {
			await page.close();
		}
	});

	it('shows the last options it is given, also when they are the late answer to a text of before: leaving it out is of the product', async () => {
		const page = await openFixture('AutocompleteSearchFixture', { width: 390, height: 844, touch: true });
		try {
			await page.raw.tap(field);
			await page.raw.keyboard.type('gu');
			expect(await page.raw.evaluate(() => (window as unknown as { asked: string[] }).asked)).toEqual(['g', 'gu']);
			await give(page, ['Guadalajara']);
			await give(page, ['Zitácuaro', 'Guadalajara']);
			expect(await options(page)).toEqual(['Zitácuaro', 'Guadalajara']);
		} finally {
			await page.close();
		}
	});
});

describe('the name, the help and the answer of an Autocomplete', () => {
	it.each([
		[390, 'help', 'false'],
		[390, 'error', 'true'],
		[1280, 'help', 'false'],
		[1280, 'error', 'true']
	])('are where those of Field are and measure the same, at %i with its %s', async (width, _, submitted) => {
		const page = await openFixture('AutocompleteFieldFixture', { width, height: 844, props: { submitted } });
		try {
			await page.raw.waitForSelector('#autocomplete input[role="combobox"]');
			await page.fontsDrawn();
			const drawn = (id: string) =>
				page.raw.evaluate((id) => {
					const from = document.querySelector(id)!.getBoundingClientRect();
					const of = (selector: string) => {
						const one = document.querySelector(`${id} ${selector}`)!;
						const { left, top, width, height } = one.getBoundingClientRect();
						const { font, color, borderColor, borderRadius, backgroundColor } = getComputedStyle(one);
						return { box: [left - from.left, top - from.top, width, height].map((one) => Math.round(one * 100) / 100), font, color, borderColor, borderRadius, backgroundColor };
					};
					return { height: from.height, name: of('.t-label'), optional: of('.t-label-opt'), field: of('input.t-input'), says: of('.t-help'), text: document.querySelector(`${id} .t-help`)!.textContent };
				}, id);
			const mine = await drawn('#autocomplete');
			expect(mine).toEqual(await drawn('#field'));
			expect(mine.text).toBe(submitted === 'true' ? 'Elige la ciudad donde vives.' : 'La ciudad donde vives.');
		} finally {
			await page.close();
		}
	});
});

describe('the button that empties an Autocomplete', () => {
	it('measures 40, keeps the focus in the field with a tap and shows the whole list', async () => {
		const page = await openFixture('AutocompleteFixture', { width: 320, height: 568, touch: true, props: { value: 'San Cristóbal de las Casas' } });
		try {
			await page.raw.waitForSelector(field);
			const [box, button] = [await page.rect(field), await page.rect('.t-fieldbtn')];
			expect([button.width, button.height, button.right <= box.right]).toEqual([40, 40, true]);
			await page.raw.tap('.t-fieldbtn');
			await shown(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#value')]).toEqual(['', '']);
			expect(await page.raw.evaluate(() => document.activeElement!.id)).toBe('city');
			expect(await page.raw.locator('.t-fieldbtn').isVisible()).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('an Autocomplete in the form of a product', () => {
	it.each(['a press on its button', 'Enter with the list closed'])('sends the option and never what was typed, with %s', async (how) => {
		const page = await openFixture('AutocompleteFormFixture', { width: 390, height: 844, touch: true, props: { value: 'Comitán' } });
		try {
			await page.raw.tap(field);
			await page.raw.keyboard.type('guadalajara');
			await shown(page);
			if (how.startsWith('Enter')) {
				await page.raw.keyboard.press('Escape');
				await page.raw.keyboard.press('Enter');
			} else await page.raw.tap('#send');
			await expect.poll(() => page.raw.textContent('#sent')).toBe('[["city","Guadalajara"]]');
			await page.raw.fill(field, 'xyz');
			await page.raw.tap('#send');
			await expect.poll(() => page.raw.textContent('#sent')).toBe('[["city","Guadalajara"]] [["city","Guadalajara"]]');
			expect(await page.raw.inputValue(field)).toBe('Guadalajara');
		} finally {
			await page.close();
		}
	});

	it('is not sent with Enter in its open list, which chooses', async () => {
		const page = await openFixture('AutocompleteFormFixture', { width: 1280, height: 800 });
		try {
			await page.raw.click(field);
			await page.raw.keyboard.type('chamula');
			await page.raw.keyboard.press('Enter');
			await gone(page);
			expect([await page.raw.inputValue(field), await page.raw.textContent('#sent')]).toEqual(['San Juan Chamula', '']);
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => page.raw.textContent('#sent')).toBe('[["city","San Juan Chamula"]]');
		} finally {
			await page.close();
		}
	});

	it('is not sent without a required one, also when what was typed is no option', async () => {
		const page = await openFixture('AutocompleteFormFixture', { width: 1280, height: 800, props: { required: 'true' } });
		try {
			await page.raw.click(field);
			await page.raw.keyboard.type('xyz');
			await page.raw.click('#send');
			await page.raw.waitForTimeout(100);
			expect([await page.raw.textContent('#sent'), await page.raw.inputValue(field), await page.raw.evaluate(() => document.activeElement!.id)]).toEqual(['', '', 'city']);
			await page.raw.keyboard.type('comitan');
			await page.raw.click('#send');
			await expect.poll(() => page.raw.textContent('#sent')).toBe('[["city","Comitán"]]');
		} finally {
			await page.close();
		}
	});

	it('goes back to what it had at the start when the form is reset', async () => {
		const page = await openFixture('AutocompleteFormFixture', { width: 1280, height: 800, props: { value: 'Comitán' } });
		try {
			await page.raw.click(field);
			await page.raw.keyboard.type('chamula');
			await page.raw.keyboard.press('Enter');
			await page.raw.click('#reset');
			await expect.poll(() => page.raw.textContent('#value')).toBe('Comitán');
			expect(await page.raw.inputValue(field)).toBe('Comitán');
			expect(await page.raw.evaluate(() => [...new FormData(document.querySelector('form')!)])).toEqual([['city', 'Comitán']]);
		} finally {
			await page.close();
		}
	});
});
