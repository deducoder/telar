import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The text of the tooltips a person sees now. */
const seen = (page: FixturePage) => page.raw.evaluate(() => [...document.querySelectorAll<HTMLElement>('.t-tip')].filter((tip) => tip.style.visibility === 'visible').map((tip) => tip.textContent!.trim()));
const shows = (page: FixturePage, ...texts: string[]) => expect.poll(() => seen(page), { timeout: 3000 }).toEqual(texts);
const drawnAt = (page: FixturePage, id: string) => page.rect(`#${id} .t-tip`);
const open = (props: Record<string, string> = {}, options = {}) => openFixture('TooltipAroundFixture', { width: 900, height: 700, props, ...options });
const point = async (page: FixturePage, selector: string) => {
	await page.raw.locator(selector).scrollIntoViewIfNeeded();
	const box = await page.rect(selector);
	return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
/** The pointer over a control, also over one that is disabled. */
const over = async (page: FixturePage, selector: string) => {
	const { x, y } = await point(page, selector);
	await page.raw.mouse.move(x, y);
	await page.raw.mouse.move(x + 1, y);
};
const byKeyboard = async (page: FixturePage, selector: string) => {
	await page.raw.keyboard.press('Shift');
	await page.raw.focus(selector);
};

describe('a Tooltip around a control', () => {
	it.each([
		['button', '.t-btn', 'Lo ven todos al instante'],
		['disabled', '.t-btn', 'Falta el nombre'],
		['link', 'a', 'Se abre en otra página'],
		['field', 'input', 'Como viene en tu recibo'],
		['switch', 'input', 'También por correo'],
		['both', '.t-iconbtn', 'Falta elegir algo']
	])('shows its text alone with the pointer over it, 8 over what is inside, and takes it away: %s', async (id, control, text) => {
		const page = await open();
		try {
			await over(page, `#${id} ${control}`);
			await shows(page, text);
			const [tip, inside] = [await drawnAt(page, id), await page.rect(`#${id} .t-tipped > :first-child`)];
			expect(inside.top - tip.bottom).toBeCloseTo(8, 0);
			await page.raw.mouse.move(880, 690);
			await shows(page);
		} finally {
			await page.close();
		}
	});

	it('shows it with the keyboard, also in a field, and not when a field is pressed to write in it', async () => {
		const page = await open();
		try {
			for (const [id, control, text] of [['button', '.t-btn', 'Lo ven todos al instante'], ['field', 'input', 'Como viene en tu recibo']]) {
				await byKeyboard(page, `#${id} ${control}`);
				await shows(page, text);
				await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
				await shows(page);
			}
			await page.raw.click('#field input', { position: { x: 20, y: 20 } });
			expect(await page.raw.evaluate(() => document.activeElement!.tagName)).toBe('INPUT');
			expect(await seen(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('is quiet while the menu of its button is open', async () => {
		const page = await open();
		try {
			await over(page, '#menu .t-btn');
			await shows(page, 'Lo que se puede hacer');
			await page.raw.click('#menu .t-btn');
			await page.raw.getByRole('menuitem', { name: 'Duplicar' }).waitFor();
			await shows(page);
			await page.raw.getByRole('menuitem', { name: 'Duplicar' }).hover();
			await page.raw.waitForTimeout(700); // fixed wait: the text would show at 500, and nothing says that it will not
			expect(await seen(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('changes neither the place nor the size of what is inside', async () => {
		const page = await open();
		try {
			const [field, around] = [await page.rect('#field .t-field'), await page.rect('#field')];
			expect([field.width, field.left]).toEqual([around.width, around.left]);
			expect(await page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-tipped')!).display)).toBe('contents');
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('is whole in a phone when it is long, in more lines', async () => {
		const page = await open({}, { width: 390 });
		try {
			await byKeyboard(page, '#long button');
			await shows(page, 'Una explicación tan larga que no cabe en un solo renglón de un teléfono, y que se tiene que leer completa');
			const tip = await drawnAt(page, 'long');
			expect([tip.left >= 8, tip.right <= 382, tip.height > 40]).toEqual([true, true, true]);
			// The focus may still be bringing its control into sight
			await expect.poll(async () => Math.round((await page.rect('#long button')).top - (await drawnAt(page, 'long')).bottom)).toBe(8);
		} finally {
			await page.close();
		}
	});

	it('goes when its control does', async () => {
		const page = await open();
		try {
			await over(page, '#gone button');
			await shows(page, 'Se quita solo');
			await page.raw.evaluate(() => (window as unknown as { __there: (one: boolean) => void }).__there(false));
			await shows(page);
		} finally {
			await page.close();
		}
	});

	it('goes with its control in a box that scrolls, whole over it, and goes away when the control does', async () => {
		const page = await open({ box: 'scroll' });
		const scroll = (by: number) => page.raw.evaluate((by) => void document.querySelector('#zone')!.scrollBy(0, by), by);
		try {
			await byKeyboard(page, '#button button');
			await shows(page, 'Lo ven todos al instante');
			await scroll(50);
			// Its button is at the top of the box, which is the one of the window: the text goes on, 8 from it, over everything
			const away = async () => {
				const [tip, button] = [await drawnAt(page, 'button'), await page.rect('#button button')];
				return Math.round(Math.min(Math.abs(button.top - tip.bottom), Math.abs(tip.top - button.bottom)));
			};
			await expect.poll(away).toBe(8);
			const tip = await drawnAt(page, 'button');
			expect(await page.raw.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.t-tip'), { x: (tip.left + tip.right) / 2, y: (tip.top + tip.bottom) / 2 })).toBe(true);
			await scroll(300);
			await shows(page);
		} finally {
			await page.close();
		}
	});

	it.each(['sheet', 'dialog'])('closes alone with Escape in a %s, and the next one closes the layer', async (box) => {
		const page = await open({ box }, { width: 700 });
		try {
			await still(page.raw, box === 'sheet' ? '.t-sheet' : '.t-dialog');
			for (const [selector, text] of [['#button button', 'Lo ven todos al instante'], ['#icon button', 'Guardar']]) {
				await byKeyboard(page, selector);
				await shows(page, text);
				await page.raw.keyboard.press('Escape');
				await shows(page);
				expect(await page.raw.textContent('#open')).toBe('true');
			}
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => page.raw.textContent('#open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('is heard as the description of its control, after its name', async () => {
		const page = await open();
		try {
			const told = (id: string) =>
				page.raw.evaluate((id) => {
					const one = document.querySelector(`#${id} :is(button,a,input)`)!;
					return one.getAttribute('aria-describedby')?.split(' ').map((by) => document.getElementById(by)?.textContent!.trim());
				}, id);
			expect(await told('button')).toEqual(['Lo ven todos al instante']);
			expect(await told('field')).toEqual(['Como viene en tu recibo']);
			expect(await told('both')).toEqual(['Falta elegir algo']);
			if (page.engine === 'chromium') {
				const client = await page.raw.context().newCDPSession(page.raw);
				const { nodes } = (await client.send('Accessibility.getFullAXTree')) as { nodes: { name?: { value: string }; description?: { value: string }; role?: { value: string } }[] };
				const heard = (name: string) => nodes.find((one) => one.name?.value === name && one.role?.value !== 'StaticText' && one.role?.value !== 'InlineTextBox')?.description?.value;
				expect([heard('Publicar'), heard('Folio'), heard('Agregar')]).toEqual(['Lo ven todos al instante', 'Como viene en tu recibo', 'Falta elegir algo']);
				expect(heard('Guardar') ?? '').toBe('');
			}
		} finally {
			await page.close();
		}
	});
});

describe('the name of an IconButton', () => {
	it('shows with the pointer also while it is disabled', async () => {
		const page = await open();
		try {
			await over(page, '#icon-off button');
			await shows(page, 'Borrar');
		} finally {
			await page.close();
		}
	});

	it('makes no page wider while it is closed, with its button at the edge of a phone, and shows whole', async () => {
		const page = await open({}, { width: 390 });
		const wide = () => page.raw.evaluate(() => document.documentElement.scrollWidth);
		try {
			expect(await wide()).toBe(390);
			await byKeyboard(page, '#edge button');
			await shows(page, 'Compartir el enlace de esta página con otra persona');
			expect((await drawnAt(page, 'edge')).right).toBeLessThanOrEqual(390);
			expect(await wide()).toBe(390);
		} finally {
			await page.close();
		}
	});

	it('stays while it waits, and it keeps the focus of the keyboard and its size', async () => {
		const page = await open();
		const busy = (next: boolean) => page.raw.evaluate((next) => (window as unknown as { __busy: (one: boolean) => void }).__busy(next), next);
		try {
			await point(page, '#icon button');
			const size = await page.rect('#icon button');
			await byKeyboard(page, '#icon button');
			await busy(true);
			await page.raw.waitForSelector('#icon .is-busy .t-spin:not(.is-out)');
			await page.raw.keyboard.press('Enter');
			await page.raw.keyboard.press('Space');
			expect(await page.raw.textContent('#done')).toBe('0');
			expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe('Guardar');
			expect(await seen(page)).toEqual(['Guardar']);
			expect(await page.rect('#icon button')).toMatchObject({ width: size.width, height: size.height, left: size.left, top: size.top });
			await busy(false);
			await page.raw.keyboard.press('Enter');
			expect(await page.raw.textContent('#done')).toBe('1');
		} finally {
			await page.close();
		}
	});
});

describe('held with a finger', () => {
	const hold = async (page: FixturePage, selector: string) => {
		const at = await point(page, selector);
		const finger = await page.finger();
		await finger.down(at);
		await page.raw.waitForTimeout(700); // fixed wait: how long the finger stays, past the 500 of a long press
		return finger;
	};
	const phone = { width: 390, height: 700, touch: true };

	it.each([
		['#button button', 'Lo ven todos al instante'],
		['#icon button', 'Guardar'],
		['#icon-link a', 'Ajustes']
	])('shows the text and takes it away 1.5 s after it lifts: %s', async (selector, text) => {
		const page = await open({}, phone);
		try {
			const finger = await hold(page, selector);
			await shows(page, text);
			await finger.up();
			expect(await seen(page)).toEqual([text]);
			await shows(page);
		} finally {
			await page.close();
		}
	});

	// The one that draws its button is the measure of the others. WebKit sends no click from the finger of a test: there, that nothing stops it
	it.each([
		['TooltipFixture', '#component button', ''],
		['TooltipAroundFixture', '#button button', ''],
		['TooltipAroundFixture', '#icon button', ''],
		['TooltipAroundFixture', '#link a', '#ayuda'],
		['TooltipAroundFixture', '#icon-link a', '#ajustes']
	])('still acts when the finger lifts after its text showed, as the button of the first form: %s %s', async (fixture, selector, goes) => {
		const page = await openFixture(fixture, phone);
		try {
			await page.raw.evaluate(() => {
				const heard: string[] = [];
				Object.assign(window, { __heard: heard });
				// Told once everything has heard it
				for (const type of ['pointerup', 'touchend', 'click']) addEventListener(type, (event) => setTimeout(() => heard.push(type + (event.defaultPrevented ? ' stopped' : ''))), true);
			});
			const finger = await hold(page, selector);
			expect(await seen(page)).toHaveLength(1);
			await finger.up();
			await expect.poll(() => page.raw.evaluate(() => (window as unknown as { __heard: string[] }).__heard)).toEqual(['pointerup', 'touchend', ...(nativeTouch() ? ['click'] : [])]);
			if (nativeTouch()) expect(new URL(page.raw.url()).hash).toBe(goes);
		} finally {
			await page.close();
		}
	});

	it('leaves a link that goes out of the app to the menu of the links, with no text over it', async () => {
		const page = await open({ held: '1' }, phone);
		try {
			const finger = await hold(page, '#icon-out a');
			await page.raw.getByRole('menuitem', { name: 'Copiar enlace' }).waitFor();
			expect(await seen(page)).toEqual([]);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it.runIf(nativeTouch())('shows nothing with a tap, which only acts', async () => {
		const page = await open({}, phone);
		try {
			const { x, y } = await point(page, '#button button');
			await page.raw.touchscreen.tap(x, y);
			await expect.poll(() => page.raw.textContent('#done')).toBe('1');
			await page.raw.waitForTimeout(700); // fixed wait: the text would show at 500, and nothing says that it will not
			expect(await seen(page)).toEqual([]);
		} finally {
			await page.close();
		}
	});
});
