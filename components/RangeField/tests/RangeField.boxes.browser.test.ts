import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const ENDS: Record<string, Record<string, string>> = {
	quantity: { start: 'number:2', end: 'number:8', min: 'number:1', max: 'number:20' },
	number: { start: 'number:1000', end: 'number:12500' },
	money: { start: 'number:150', end: 'number:900' },
	percent: { start: 'number:10', end: 'number:25' },
	date: { start: '2026-12-14', end: '2026-12-18' },
	time: { start: '09:00', end: '13:00' }
};
/** The three places of Telar, and whether they are touched. */
const PLACES = { phone: [390, 844, true], tablet: [834, 1194, true], computer: [1280, 800, false] } as const;

const ready = async (page: FixturePage, own: boolean, type: string) => {
	if (own && type === 'date') await page.raw.waitForSelector('.t-date');
	if (own && type === 'time') await page.raw.waitForSelector('[role="combobox"]');
};
async function draw<T>(place: keyof typeof PLACES, type: string, props: Record<string, string>, look: (page: FixturePage) => Promise<T>, size?: number) {
	const [width, height, touch] = PLACES[place];
	const page = await openFixture('RangeTypesFixture', { width: size ?? width, height, touch, props: { type, ...ENDS[type], ...props } });
	try {
		await page.raw.waitForSelector('.t-range');
		await ready(page, place !== 'phone', type);
		return await look(page);
	} finally {
		await page.close();
	}
}
const boxes = (page: FixturePage) => page.raw.locator('.t-range > div');
/** What a person writes in, or presses, in each box. */
const REACHED = 'input:not([type="hidden"], [aria-hidden]), button.t-date';
const red = (page: FixturePage) => boxes(page).evaluateAll((all) => all.map((one) => !!one.querySelector('.is-error')));
const errors = (page: FixturePage) => page.raw.locator('.t-help--error').allTextContents();
const sent = (page: FixturePage) => page.raw.textContent('#sent');
/** The box that holds the focus, from 0. */
const focused = (page: FixturePage) => boxes(page).evaluateAll((all) => all.findIndex((one) => one.contains(document.activeElement)));
const press = (page: FixturePage, selector: string, touch: boolean) => (touch ? page.raw.tap(selector) : page.raw.click(selector));

describe('the name of a range', () => {
	it.each(Object.keys(ENDS))('is seen once over a %s, and the ones of its boxes are only heard', async (type) => {
		await draw('computer', type, {}, async (page) => {
			const hidden = await page.raw.locator('.t-range .t-vh').evaluateAll((all) => all.map((one) => [one.textContent, one.getBoundingClientRect().width, one.getBoundingClientRect().height, getComputedStyle(one).clip]));
			const [start, end] = type === 'quantity' ? ['Mínimo', 'Máximo'] : type === 'date' ? ['Inicio', 'Fin'] : ['Desde', 'Hasta'];
			expect(hidden).toEqual([start, end].map((name) => [name, 1, 1, 'rect(0px, 0px, 0px, 0px)']));
			const seen = await page.raw.locator('.t-label').evaluateAll((all) => all.filter((one) => one.getBoundingClientRect().height > 1).length);
			expect(seen).toBe(1);
			// What the browser gives a screen reader
			for (const name of [start, end]) expect(await page.raw.getByRole(type === 'date' ? 'button' : type === 'time' ? 'combobox' : 'textbox', { name: type === 'date' ? new RegExp(`^${name}`) : name, exact: true }).count()).toBe(1);
		});
	});

	it('does not make the page longer from inside a box that scrolls', async () => {
		await draw('computer', 'number', { top: '3000' }, async (page) => {
			await page.raw.addStyleTag({ content: 'body{margin:0}.telar{min-height:0!important;height:300px;overflow:auto}' });
			expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBe(0);
		});
	});
});

describe('what each box of a day or a time brings', () => {
	it.each([
		['date', 'tablet'],
		['date', 'computer'],
		['time', 'tablet'],
		['time', 'computer']
	] as const)('shows the icon of a %s in both boxes on a %s', async (type, place) => {
		await draw(place, type, {}, async (page) => {
			const icons = await boxes(page).evaluateAll((all) =>
				all.map((one) => {
					const icon = one.querySelector('.t-affix > .t-ico')!;
					const [mine, box] = [icon.getBoundingClientRect(), one.getBoundingClientRect()];
					return [mine.width, mine.height, mine.left - box.left, mine.top - box.top, getComputedStyle(icon).visibility];
				})
			);
			const top = place === 'computer' ? 10 : 14;
			expect(icons).toEqual([[20, 20, 16, top, 'visible'], [20, 20, 16, top, 'visible']]);
		});
	});

	it.each(['date', 'time'])('leaves the touch of a %s to the field of the phone, and opens nothing of Telar', async (type) => {
		await draw('phone', type, {}, async (page) => {
			for (const at of [0, 1]) {
				const under = await boxes(page).nth(at).locator('.t-affix').evaluate((one) => {
					const { x, y, width, height } = one.getBoundingClientRect();
					const field = document.elementFromPoint(x + width / 2, y + height / 2) as HTMLInputElement;
					return `${field.localName} ${field.type}`;
				});
				expect(under).toBe(`input ${type}`);
				await boxes(page).nth(at).locator('.t-affix').tap();
				await page.raw.waitForTimeout(200);
				expect(await focused(page)).toBe(at);
				expect(await page.raw.locator('[role="dialog"], [role="combobox"], .t-menu-wrap, .t-date').count()).toBe(0);
			}
		});
	});

	it('keeps the icon of a day in a narrow window with a mouse', async () => {
		await draw('computer', 'date', {}, async (page) => {
			expect(await page.raw.locator('.t-range .t-ico').evaluateAll((all) => all.map((one) => one.getClientRects().length))).toEqual([1, 1]);
			expect(await page.style('.t-date', ['paddingLeft'])).toEqual({ paddingLeft: '44px' });
		}, 320);
	});

	it.each([
		['computer', 2],
		['tablet', 2],
		['phone', 0]
	] as const)('empties an optional time from its own button on a %s, or only from its clock on a phone', async (place, count) => {
		await draw(place, 'time', { optional: 'opcional' }, async (page) => {
			expect(await page.raw.locator('.t-range .t-fieldbtn').count()).toBe(count);
			if (!count) return expect(await page.style('.t-range input', ['paddingRight'])).toEqual({ paddingRight: '16px' });
			await press(page, '.t-range > div:last-child .t-fieldbtn', place === 'tablet');
			expect(await page.raw.textContent('#value')).toBe('09:00 ');
			expect(await errors(page)).toEqual([]);
		});
	});
});

describe('what a box opens at the side of the window', () => {
	const cases = (['date', 'time'] as const).flatMap((type) => (['tablet', 'computer'] as const).flatMap((place) => (['left', 'right'] as const).flatMap((side) => [440, 300].map((wide) => [type, place, side, wide] as const))));
	it.each(cases)('is whole in it: a %s on a %s, at its %s side, in a range of %i', async (type, place, side, wide) => {
		const [width, , touch] = PLACES[place];
		await draw(place, type, { wide: String(wide), left: side === 'left' ? '0' : String(width - 32 - wide) }, async (page) => {
			const range = await page.rect('.t-range');
			expect(Math.round(side === 'left' ? range.left : width - range.right)).toBe(16);
			for (const at of [1, 2]) {
				await press(page, `.t-range > div:nth-of-type(${at}) .t-affix`, touch);
				const panel = `.t-range > div:nth-of-type(${at}) .t-menu-wrap:not(.is-closed)`;
				await page.raw.waitForSelector(panel);
				await page.raw.waitForFunction((one) => document.querySelector(one)?.getAnimations().length === 0, panel);
				const box = await page.rect(`${panel} > *`);
				expect(box.left).toBeGreaterThanOrEqual(0);
				expect(box.right).toBeLessThanOrEqual(width);
				expect(box.top).toBeGreaterThanOrEqual(0);
				expect(box.bottom).toBeLessThanOrEqual(PLACES[place][1]);
				expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
			}
		});
	});
});

describe('the days out of the limits of a range', () => {
	it('are off in the calendar of both boxes', async () => {
		await draw('computer', 'date', { min: '2026-12-10', max: '2026-12-20' }, async (page) => {
			for (const at of [1, 2]) {
				await page.raw.click(`.t-range > div:nth-of-type(${at}) .t-date`);
				const days = page.raw.locator(`.t-range > div:nth-of-type(${at}) .t-cal-body button`);
				await days.first().waitFor();
				const on = await days.evaluateAll((all) => all.filter((one) => one.getAttribute('aria-disabled') !== 'true').map((one) => one.textContent!.trim()));
				expect(on).toEqual(['10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20']);
				await days.getByText('22', { exact: true }).click({ force: true });
				expect(await page.raw.textContent('#value')).toBe('2026-12-14 2026-12-18');
				await page.raw.keyboard.press('Escape');
			}
		});
	});
});

describe('the sign of a range', () => {
	it.each([
		['money', 390],
		['money', 320],
		['percent', 390],
		['percent', 320]
	])('leaves room to the number of a %s at %i', async (type, width) => {
		await draw('phone', type, type === 'percent' ? { start: 'number:100', end: 'number:100' } : {}, async (page) => {
			const free = await boxes(page).evaluateAll((all) =>
				all.map((one) => {
					const field = one.querySelector<HTMLInputElement>('.t-input')!;
					const { left, right } = field.getBoundingClientRect();
					const { paddingLeft, paddingRight, font } = getComputedStyle(field);
					const pen = document.createElement('canvas').getContext('2d')!;
					pen.font = font;
					const from = left + field.clientLeft + parseFloat(paddingLeft);
					const pre = one.querySelector('.pre')?.getBoundingClientRect();
					const suf = one.querySelector('.suf')?.getBoundingClientRect();
					return { before: pre && from - pre.right, after: suf && suf.left - (right - field.clientLeft - parseFloat(paddingRight)), fits: from + pen.measureText(field.value).width <= (suf?.left ?? right) };
				})
			);
			for (const { before, after, fits } of free) {
				expect(fits).toBe(true);
				if (type === 'money') {
					// 6, and up to 2 more where the letter draws a narrower sign: the number never starts before 32
					expect(before).toBeGreaterThanOrEqual(5.5);
					expect(before).toBeLessThanOrEqual(8);
				} else expect(after).toBeGreaterThanOrEqual(6);
			}
		}, width);
	});
});

describe('what a person writes in a quantity', () => {
	it.each([
		['30', 'over its most'],
		['0', 'under its least']
	])('is said when it is %s, %s, and changes nothing', async (written) => {
		await draw('phone', 'quantity', {}, async (page) => {
			const field = boxes(page).nth(1).locator('input[inputmode]');
			await field.fill(written);
			expect(await errors(page)).toEqual([]);
			await field.blur();
			await page.raw.waitForSelector('.t-help--error');
			expect([await errors(page), await red(page), await field.inputValue(), await page.raw.textContent('#value')]).toEqual([['Escribe un número del 1 al 20.'], [false, true], written, '2 8']);
		});
	});
});

describe('an end before its start', () => {
	it.each([
		['quantity', '1', 'El mínimo no puede pasar del máximo.'],
		['money', '20', 'El final no puede ser menor que el inicio.'],
		['percent', '5', 'El final no puede ser menor que el inicio.']
	])('is red in both boxes of a %s, with one message', async (type, written, message) => {
		await draw('phone', type, {}, async (page) => {
			const field = boxes(page).nth(1).locator('input[inputmode]');
			await field.fill(written);
			await field.blur();
			await page.raw.waitForSelector('.t-help--error');
			expect([await errors(page), await red(page)]).toEqual([[message], [true, true]]);
			const danger = await page.raw.evaluate(() => {
				const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
				probe.style.color = 'var(--danger)';
				const color = getComputedStyle(probe).color;
				probe.remove();
				return color;
			});
			const drawn = await page.raw.locator('.t-range .is-error').evaluateAll((all) => all.map((one) => getComputedStyle(one).boxShadow + getComputedStyle(one).borderColor));
			for (const one of drawn) expect(one).toContain(danger);
		});
	});
});

describe('a required range', () => {
	const cases = [
		['number', 'computer', '5000'],
		['money', 'computer', '500'],
		['percent', 'computer', '50'],
		['date', 'computer', '2026-12-20'],
		['time', 'computer', '14:00'],
		['date', 'phone', '2026-12-20'],
		['time', 'phone', '14:00']
	] as const;
	it.each(cases)('is not sent with an empty box: a %s on a %s goes to the first one', async (type, place) => {
		for (const [props, first] of [[{ start: '', end: '' }, 0], [{ end: '' }, 1]] as [Record<string, string>, number][])
			await draw(place, type, { required: '1', ...props }, async (page) => {
				await press(page, '#send', place === 'phone');
				await page.raw.waitForTimeout(200);
				expect([await sent(page), await focused(page)]).toEqual(['', first]);
				// The panel of Telar covers what the browser would say, so the range says it once; any other field is of the browser
				const own = place === 'computer' && (type === 'date' || type === 'time');
				const said = await boxes(page).nth(first).locator('input:not([type="hidden"])').first().evaluate((one) => (one as HTMLInputElement).validationMessage);
				expect(said).not.toBe('');
				expect(await errors(page)).toEqual(own ? [said] : []);
			});
	});

	it.each(cases)('is sent once both boxes have their %s on a %s', async (type, place) => {
		await draw(place, type, { required: '1' }, async (page) => {
			await press(page, '#send', place === 'phone');
			const values = [ENDS[type].start, ENDS[type].end].map((one) => one.replace('number:', ''));
			expect(await sent(page)).toBe(JSON.stringify([['start', values[0]], ['end', values[1]]]));
		});
	});

	it('is always sent in a quantity, which is never empty', async () => {
		await draw('computer', 'quantity', { required: '1' }, async (page) => {
			await page.raw.click('#send');
			expect(await sent(page)).toBe('[["start","2"],["end","8"]]');
		});
	});
});

describe('a range that is off', () => {
	const OFF = Object.keys(ENDS).flatMap((type) => (['phone', 'computer'] as const).map((place) => [type, place] as const));
	it.each(OFF)('cannot be opened, reached or sent: a %s on a %s', async (type, place) => {
		await draw(place, type, { off: '1' }, async (page) => {
			const touch = place === 'phone';
			for (const at of [0, 1]) {
				const spot = (await boxes(page).nth(at).boundingBox())!;
				const [x, y] = [spot.x + spot.width / 2, spot.y + spot.height / 2];
				if (touch) await page.raw.touchscreen.tap(x, y);
				else await page.raw.mouse.click(x, y);
			}
			await page.raw.waitForTimeout(150);
			expect(await page.raw.locator('.t-menu-wrap').count()).toBe(0);
			expect(await focused(page)).toBe(-1);
			// Nor with the keyboard
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe(-1);
			await press(page, '#send', touch);
			expect(await sent(page)).toBe('[]');
			// It looks as any field that is off: a line and no filling
			const looks = await boxes(page).locator(type === 'quantity' ? '.t-stepper' : REACHED).evaluateAll((all) => all.map((one) => [getComputedStyle(one).backgroundColor, /inset/.test(getComputedStyle(one).boxShadow)]));
			expect(looks).toEqual([['rgba(0, 0, 0, 0)', true], ['rgba(0, 0, 0, 0)', true]]);
		});
	});

	it('writes the number of a quantity with the color of the ones that are off', async () => {
		const color = (type: string) => draw('computer', type, { off: '1' }, (page) => page.style('.t-range input:not([type="hidden"])', ['color']));
		expect(await color('quantity')).toEqual(await color('number'));
		expect(await color('quantity')).not.toEqual(await draw('computer', 'quantity', {}, (page) => page.style('.t-stepper input', ['color'])));
	});
});
