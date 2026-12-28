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

	it('has only the names when the icon is its own, which stays on it whatever is chosen', async () => {
		await open({ options: full.map(({ value, label }) => ({ value, label })), icon: ICON, value: 'cash' }, async (page) => {
			const own = () => page.raw.locator('.t-select > .t-select-sign:not([data-was]) path').evaluateAll((all) => all.map((one) => one.getAttribute('d')));
			await unfold(page);
			expect((await drawn(page)).appearance).toBe('base-select');
			expect((await rows(page)).map(({ text, icon }) => [text, icon])).toEqual([['Efectivo', false], ['Terminal', false], ['Tarjeta', false], ['Transferencia', false]]);
			await page.raw.locator('#pick option', { hasText: 'Tarjeta' }).click();
			await expect.poll(() => page.raw.textContent('#value')).toBe('"card"');
			expect(await own()).toEqual([ICON]);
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

	it('does not say its error while its list is opened with the keyboard and gone through, only once it is left', async () => {
		await open({ error: 'Elige cómo vas a pagar.' }, async (page) => {
			await page.raw.focus('#pick');
			await page.raw.keyboard.press('Space');
			await expect.poll(() => page.raw.evaluate(() => document.querySelector('#pick')!.matches(':open'))).toBe(true);
			await page.raw.keyboard.press('ArrowDown');
			await page.settled();
			expect(await page.raw.locator('.t-help--error').count()).toBe(0);
		});
	});

	it('says its error when its list is closed with a press out of it and nothing is chosen', async () => {
		await open({ error: 'Elige cómo vas a pagar.' }, async (page) => {
			await unfold(page);
			await page.raw.mouse.click(900, 600);
			await expect.poll(() => rows(page)).toEqual([]);
			await page.raw.mouse.click(900, 600);
			await expect.poll(() => page.raw.locator('.t-help--error').count()).toBe(1);
		});
	});

	it('does not say its error in the middle of a choice', async () => {
		await open({ error: 'Elige cómo vas a pagar.' }, async (page) => {
			await page.raw.evaluate(() => {
				Object.assign(window, { seen: 0 });
				new MutationObserver(() => document.querySelector('.t-help--error') && Object.assign(window, { seen: 1 })).observe(document.body, { subtree: true, childList: true });
			});
			await unfold(page);
			await page.raw.locator('#pick option', { hasText: 'Tarjeta' }).click();
			await expect.poll(() => page.raw.textContent('#value')).toBe('"card"');
			await page.settled();
			expect(await page.raw.evaluate(() => (window as unknown as { seen: number }).seen)).toBe(0);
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
});

describe('the list of Select on a phone', () => {
	const phone = { width: 390, height: 760, touch: true };

	it.each([['with only names', {}, false], ['with only names, loose', {}, true], ['with an icon', { icon: ICON }, false], ['with a second line', { detail: 'Al recibir' }, true]])('is the one of Telar %s', async (_, more, compact) => {
		await open({ compact, options: [{ value: 'cash', label: 'Efectivo', ...more }, { value: 'card', label: 'Tarjeta' }] }, async (page) => {
			await unfold(page);
			expect((await drawn(page)).appearance).toBe('base-select');
			await page.raw.locator('#pick option', { hasText: 'Tarjeta' }).tap();
			await expect.poll(() => page.raw.textContent('#value')).toBe('"card"');
		}, phone);
	});
});

describe('Select where the browser cannot draw the list of Telar', () => {
	const without = { prepare: (page: { addInitScript: (fn: () => void) => Promise<unknown> }) => page.addInitScript(() => { const own = CSS.supports.bind(CSS) as (...all: string[]) => boolean; CSS.supports = ((...all: string[]) => !all.join().includes('base-select') && own(...all)) as typeof CSS.supports; }).then(() => {}) };

	it.each([
		['on a computer, with all they can have', full, {}, ['Efectivo', 'Terminal', 'Tarjeta', 'Transferencia · No disponible hoy']],
		['on a phone, with all they can have', full, { width: 390, height: 760, touch: true }, ['Efectivo', 'Terminal', 'Tarjeta', 'Transferencia · No disponible hoy']],
		['on a phone, with only names', full.map(({ value, label }) => ({ value, label })), { width: 390, height: 760, touch: true }, ['Efectivo', 'Terminal', 'Tarjeta', 'Transferencia']]
	])('has the one of the browser, with the names, %s', async (_, options, size, names) => {
		await open({ options }, async (page) => {
			expect(await page.raw.locator('#pick option:not([hidden])').allTextContents()).toEqual(names);
			expect(await page.raw.locator('#pick :is(button, legend, svg)').count()).toBe(0);
		}, { ...size, ...without } as OpenOptions);
	});
});

describe('a list of Select with more than fits', () => {
	const names = (count: number, more: object = {}) => Array.from({ length: count }, (_, at) => ({ value: `o${at}`, label: `Opción ${at + 1}`, ...more }));
	/** Where the list ends, where its field is, and how much of the name of the last row in sight is seen: 0.5 is half of it. */
	const shape = async (page: FixturePage) => {
		await unfold(page);
		return page.raw.evaluate(() => {
			const pick = document.querySelector<HTMLSelectElement>('#pick')!;
			const all = [...pick.options].filter((one) => one.offsetHeight);
			const [field, first] = [pick.getBoundingClientRect(), (all[0].closest('optgroup') ?? all[0]).getBoundingClientRect()];
			// The list starts 9 over its first row: 8 inside and 1 of line
			const top = first.top - 9;
			const end = top + parseFloat(getComputedStyle(pick, '::picker(select)').height);
			const last = all.map((one) => { const text = document.createRange(); text.selectNodeContents(one.querySelector('span')!.firstChild!); return text.getBoundingClientRect(); }).findLast((one) => one.top < end - 1)!;
			return { seen: Math.min(1, (end - 1 - last.top) / last.height), top, end, field: { top: field.top, bottom: field.bottom }, page: scrollY };
		});
	};

	it.each([
		['with names', names(20)],
		['with a second line', names(20, { detail: 'Dice algo más' })],
		['with groups', names(20).map((one, at) => ({ ...one, group: `Grupo ${Math.floor(at / 4)}` }))]
	])('ends in the middle of a name %s, so it is seen that there is more', async (_, options) => {
		await open({ options }, async (page) => {
			const { seen, top, end } = await shape(page);
			expect(seen).toBeGreaterThan(0.3);
			expect(seen).toBeLessThan(0.7);
			expect(end - top).toBeLessThanOrEqual(320);
		});
	});

	it('is as tall as its rows when they all fit', async () => {
		await open({ options: names(4) }, async (page) => {
			const { seen, top, end } = await shape(page);
			expect([seen, Math.round(end - top)]).toEqual([1, 4 * 44 + 18]);
		});
	});

	it('opens with the option chosen in sight', async () => {
		await open({ options: names(20), value: 'o14' }, async (page) => {
			// Its first row is out of sight, so the list is measured from its field, 8 over it
			const { top, end, field } = await shape(page);
			const chosen = (await rows(page))[14];
			expect(chosen.top).toBeGreaterThan(field.bottom + 8);
			expect(chosen.bottom).toBeLessThan(field.bottom + 8 + end - top);
		});
	});

	it.each([
		['with names', names(20)],
		['with a second line', names(20, { detail: 'Dice algo más' })],
		['with groups', names(20).map((one, at) => ({ ...one, group: `Grupo ${Math.floor(at / 4)}` }))],
		['with groups and a second line', names(9, { detail: 'Dice algo más' }).map((one, at) => ({ ...one, group: `Grupo ${Math.floor(at / 3)}` }))]
	])('opens with the option chosen in sight and nothing cut at its top, %s', async (_, options) => {
		for (const [at, size] of [[3, { width: 390, height: 844, touch: true }], [5, {}], [6, { width: 390, height: 844, touch: true }], [7, {}], [options.length - 2, {}], [options.length - 1, { width: 390, height: 844, touch: true }]] as [number, OpenOptions][]) {
			await open({ options, value: `o${at}` }, async (page) => {
				await unfold(page);
				const seen = await page.raw.evaluate((at) => {
					const pick = document.querySelector<HTMLSelectElement>('#pick')!;
					// It opens 8 under its field, with a line of 1
					const top = pick.getBoundingClientRect().bottom + 9;
					const end = top + parseFloat(getComputedStyle(pick, '::picker(select)').height) - 2;
					const box = (one: Element) => { const text = document.createRange(); text.selectNodeContents(one); return text.getBoundingClientRect(); };
					const texts = [...pick.querySelectorAll('legend, option:not([hidden]) > span')].map(box).filter((one) => one.bottom > top);
					const chosen = box(pick.querySelectorAll('option:not([hidden]) > span')[at]);
					const halves = [...pick.querySelectorAll('option:not([hidden]) > span')].map((one) => box(one.firstChild!)).filter((one) => one.top < end && one.bottom > end);
					return { first: Math.round(texts[0].top - top), chosen: chosen.top >= top && chosen.bottom <= end, more: halves.length, last: box([...pick.querySelectorAll('option > span')].at(-1)!).bottom <= end };
				}, at);
				// What is first is as far from the edge as in a list that starts at its beginning
				expect(seen.first, `the option ${at}`).toBeGreaterThanOrEqual(12);
				expect(seen.first, `the option ${at}`).toBeLessThanOrEqual(22);
				expect(seen.chosen, `the option ${at}`).toBe(true);
				// And it still ends in the middle of a name, unless it is the end
				expect(seen.more === 1 || seen.last, `the option ${at}`).toBe(true);
			}, size);
		}
	}, 90000);

	it('opens down, and up only when it does not fit there, without moving the page', async () => {
		await open({ options: names(20) }, async (page) => {
			const { top, field, page: scrolled } = await shape(page);
			expect([Math.round(top - field.bottom), scrolled]).toEqual([8, 0]);
		}, { width: 1280, height: 760, props: { top: '300' } });
		await open({ options: names(20) }, async (page) => {
			const { end, field, seen } = await shape(page);
			expect(Math.round(field.top - end)).toBe(8);
			expect(seen).toBeLessThan(0.7);
		}, { width: 1280, height: 760, props: { top: '560' } });
	});
});

describe('the page behind the open list of Select', () => {
	// Safari on an iPhone cuts the page under its toolbar where a background of the whole window ends
	it('has no background of the browser over it', async () => {
		await open({ value: 'card' }, async (page) => {
			await page.raw.addStyleTag({ content: 'select::picker(select)::backdrop{background:rgb(255 0 0)!important}' });
			const corner = async () => {
				const { width, height } = page.raw.viewportSize()!;
				const shot = await page.raw.screenshot({ clip: { x: width - 2, y: height - 2, width: 1, height: 1 } });
				return shot.toString('base64');
			};
			const closed = await corner();
			await unfold(page);
			expect(await corner()).toBe(closed);
			expect(await page.raw.evaluate(() => document.adoptedStyleSheets.length)).toBe(1);
		});
	});
});
