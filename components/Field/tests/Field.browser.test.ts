import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

describe('Field in a real browser', () => {
	it('leaves 12 between its prefix or its unit and what is typed, whatever they measure', async () => {
		const page = await openFixture('FieldFixture');
		try {
			for (const [id, piece, side] of [['#phone', '.pre', 'paddingLeft'], ['#transfer', '.suf', 'paddingRight']] as const) {
				const wide = Math.ceil((await page.rect(`${id} ${piece}`)).width);
				expect(wide, id).toBeGreaterThan(16);
				expect(Math.abs(parseFloat((await page.style(`${id} .t-input`, [side]))[side]) - (16 + wide + 12)), id).toBeLessThanOrEqual(1);
			}
			expect((await page.style('#transfer .t-input', ['paddingLeft'])).paddingLeft).toBe('44px');
		} finally {
			await page.close();
		}
	});

	it('ends in one button of 40 inside the field', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const button = await page.rect('#code .t-fieldbtn');
			const field = await page.rect('#code .t-input');
			expect([button.width, button.height, field.right - button.right, button.top - field.top]).toEqual([40, 40, 4, 4]);
			await page.raw.click('#code .t-fieldbtn');
			expect(await page.raw.inputValue('#code input')).toBe('MURAL-28');
			// The ones Field brings measure the same
			await page.raw.fill('#search input', 'mural');
			await page.raw.waitForFunction(() => document.querySelector('#search .t-fieldbtn')!.getAnimations().length === 0);
			for (const id of ['#search', '#password']) {
				const own = await page.rect(`${id} .t-fieldbtn`);
				expect([own.width, own.height], id).toEqual([40, 40]);
			}
		} finally {
			await page.close();
		}
	});

	it('takes no letters from the keys, and does not change with the wheel', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			const value = () => page.raw.textContent('#value');
			await field.click();
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.type('e3x-');
			expect(await field.inputValue()).toBe('123');
			await page.raw.mouse.wheel(0, 200);
			await page.raw.keyboard.press('ArrowUp');
			expect(await value()).toBe('123');
			// The cursor stays where it was when a letter is refused in the middle
			await page.raw.keyboard.press('Home');
			await page.raw.keyboard.press('ArrowRight');
			await page.raw.keyboard.type('a9');
			expect(await field.inputValue()).toBe('1923');
			expect(await value()).toBe('1923');
		} finally {
			await page.close();
		}
	});

	/** What moves in a part of the page, by property and time; an icon that keeps turning does not count. */
	const moving = (page: FixturePage, selector: string) =>
		page.raw.evaluate(
			(one) =>
				document
					.getAnimations()
					.filter((animation) => (animation.effect as KeyframeEffect).target?.closest(one))
					.map((animation) => `${(animation as CSSTransition).transitionProperty} ${animation.effect!.getTiming().duration}`)
					.sort(),
			selector
		);

	it('brings clear and the eye in and out with a fade and a short scale, and changes the error at once', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const button = () => page.style('#search .t-fieldbtn', ['opacity', 'visibility']);
			expect(await button()).toEqual({ opacity: '0', visibility: 'hidden' });
			await page.raw.click('#search input');
			await page.raw.keyboard.type('m');
			expect(await moving(page, '#search .t-fieldbtn')).toEqual(['opacity 200', 'scale 200']);
			await page.raw.waitForFunction(() => getComputedStyle(document.querySelector('#search .t-fieldbtn')!).opacity === '1');
			await page.raw.click('#search .t-fieldbtn');
			expect(await moving(page, '#search .t-fieldbtn')).toEqual(['opacity 150', 'scale 150', 'visibility 0']);
			expect(await page.raw.evaluate(() => document.activeElement === document.querySelector('#search input'))).toBe(true);

			await page.raw.click('#password .t-fieldbtn');
			expect((await moving(page, '#password .t-swap')).filter((one) => one.startsWith('scale'))).toEqual(['scale 150', 'scale 200']);

			await page.raw.click('#fail');
			expect(await page.raw.textContent('#password [role="status"]')).toContain('Mínimo 8 caracteres.');
			expect(await moving(page, '#password .t-field-foot')).toEqual([]);
			expect((await page.style('#password .t-help--error', ['opacity', 'transitionDuration', 'animationName']))).toEqual({ opacity: '1', transitionDuration: '0s', animationName: 'none' });
		} finally {
			await page.close();
		}
	});

	it('keeps 12,50 unread when it is deleted and brought back with undo', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			await field.click();
			await page.raw.keyboard.press('ControlOrMeta+a');
			await page.raw.keyboard.press('Delete');
			await page.raw.keyboard.type('12,50');
			expect(await page.raw.textContent('#value')).toBe('null');
			await page.raw.keyboard.press('ControlOrMeta+a');
			await page.raw.keyboard.press('Delete');
			await page.raw.keyboard.press('ControlOrMeta+z');
			await page.raw.waitForFunction(() => document.querySelector<HTMLInputElement>('#people input')!.value !== '');
			expect(await field.inputValue()).toBe('12,50');
			expect(await page.raw.textContent('#value')).toBe('null');
			await field.blur();
			expect(await field.inputValue()).toBe('12,50');
			expect(await field.getAttribute('aria-invalid')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it('says no error while a password that is being written is looked at', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const says = () => page.raw.locator('#half .t-help--error').count();
			await page.raw.click('#half input');
			await page.raw.keyboard.type('mu');
			await page.raw.click('#half .t-fieldbtn');
			expect(await page.raw.getAttribute('#half input', 'type')).toBe('text');
			expect(await says()).toBe(0);
			await page.raw.click('#search input');
			// It is said after the release of the press
			await page.raw.locator('#half .t-help--error').waitFor();
			expect(await says()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('draws only its own button to clear a search, and a search with no button keeps the one of the browser', async () => {
		const page = await openFixture('FieldFixture');
		try {
			/** Presses where the browser draws its button: 16 wide, against the room the field leaves at its end. */
			const press = async (selector: string) => {
				const input = page.raw.locator(selector);
				await input.click({ position: { x: 60, y: 26 } });
				const box = await page.rect(selector);
				const end = parseFloat((await page.style(selector, ['paddingRight'])).paddingRight);
				await page.raw.mouse.click(box.right - 1 - end - 7, box.top + 26);
				return input.inputValue();
			};
			await page.raw.fill('#search input', 'mural');
			expect(await press('#search input')).toBe('mural');
			expect(await press('#toolbar input')).toBe('');
		} finally {
			await page.close();
		}
	});

	it.each([
		['#transfer', '#amount', '80'],
		['#off', '#part', '15']
	])('does not change with the wheel nor the arrows an amount or a percentage (%s)', async (id, output, value) => {
		const page = await openFixture('FieldFixture');
		try {
			await page.raw.click(`${id} input`);
			await page.raw.mouse.wheel(0, 200);
			await page.raw.mouse.wheel(0, -200);
			for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown']) await page.raw.keyboard.press(key);
			expect(await page.raw.textContent(output)).toBe(value);
		} finally {
			await page.close();
		}
	});

	it('takes a pasted $1,250, and nothing of a paste with letters', async () => {
		const page = await openFixture('FieldFixture');
		try {
			/** Copies a text from another field, and pastes it over what a field has. */
			const paste = async (text: string, into: string) => {
				await page.raw.fill('#code input', text);
				await page.raw.press('#code input', 'ControlOrMeta+a');
				await page.raw.press('#code input', 'ControlOrMeta+c');
				await page.raw.press(into, 'ControlOrMeta+a');
				await page.raw.press(into, 'ControlOrMeta+v');
			};
			await paste('$1,250', '#transfer input');
			expect(await page.raw.textContent('#amount')).toBe('1250');
			await paste('12 personas', '#people input');
			expect([await page.raw.inputValue('#people input'), await page.raw.textContent('#value')]).toEqual(['12', '12']);
			await paste('34', '#people input');
			expect(await page.raw.textContent('#value')).toBe('34');
		} finally {
			await page.close();
		}
	});

	it('keeps the cursor in its place when a password is shown and hidden', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const place = () => page.raw.locator('#password input').evaluate((one: HTMLInputElement) => [one.type, one.selectionStart, one.selectionEnd]);
			await page.raw.click('#password input');
			await page.raw.keyboard.press('Home');
			for (let i = 0; i < 3; i++) await page.raw.keyboard.press('ArrowRight');
			expect(await place()).toEqual(['password', 3, 3]);
			await page.raw.click('#password .t-fieldbtn');
			expect(await place()).toEqual(['text', 3, 3]);
			await page.raw.click('#password .t-fieldbtn');
			expect(await place()).toEqual(['password', 3, 3]);
		} finally {
			await page.close();
		}
	});

	it('draws each answer in the tone of its status, and the arc of what it checks turns', async () => {
		const page = await openFixture('FieldFixture');
		try {
			await page.raw.click('#fail');
			for (const [id, tone] of [['#password', '--danger'], ['#checking', '--info'], ['#success', '--success']]) {
				const color = await page.raw.evaluate((name) => {
					const probe = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					probe.style.color = `var(${name})`;
					const { color } = getComputedStyle(probe);
					probe.remove();
					return color;
				}, tone);
				expect((await page.style(`${id} [role="status"] .t-help`, ['color'])).color, id).toBe(color);
				if (id !== '#checking') await page.raw.waitForFunction(([one, tone]) => getComputedStyle(document.querySelector(`${one} .t-input`)!).borderTopColor === tone, [id, color]);
			}
			const angle = () => page.raw.evaluate(() => document.querySelector('#checking .t-ico')!.getAnimations({ subtree: true }).map((one) => [(one as CSSAnimation).animationName, one.playState]));
			expect(await angle()).toEqual([['t-spin', 'running']]);
		} finally {
			await page.close();
		}
	});
});

describe('Field in the form of a product', () => {
	const open = () => openFixture('FieldFormFixture');
	const read = (page: FixturePage, id: string) => page.raw.textContent(id);
	const custom = (page: FixturePage, id: string) => page.raw.locator(id).evaluate((one: HTMLInputElement) => one.validity.customError);
	const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.id);
	const write = async (page: FixturePage, id: string, text: string) => {
		await page.raw.click(id);
		await page.raw.keyboard.press('ControlOrMeta+a');
		await page.raw.keyboard.type(text);
	};

	it.each([
		['12,50', '12.50', 'Escribe una cantidad, como 1,250.00.', 'button'],
		['12.345', '12.34', 'Usa hasta 2 decimales.', 'Enter'],
		['5', '50', 'Lo menos es 10.', 'requestSubmit'],
		['5001', '5000', 'Lo más es 5,000.', 'button']
	])('is not sent with %s: the field says why, and it is sent once it says %s', async (wrong, right, says, how) => {
		const page = await open();
		try {
			const send = async () => {
				if (how === 'button') await page.raw.click('#one button[type="submit"]:not([formnovalidate])');
				else if (how === 'Enter') await page.raw.press('#amount', 'Enter');
				else await page.raw.click('#own');
			};
			await page.raw.click('#one .t-fieldbtn');
			await write(page, '#amount', wrong);
			expect(await custom(page, '#amount')).toBe(true);
			await send();
			await page.raw.getByText(says).waitFor();
			expect(await read(page, '#sent')).toBe('');
			await page.raw.waitForFunction(() => document.querySelector('#refused')!.textContent !== '');
			expect(await read(page, '#refused')).toBe('amount true');
			expect(await page.raw.locator('#amount').evaluate((one: HTMLInputElement) => one.validationMessage)).toBe(says);
			expect(await focused(page)).toBe('amount');
			// The password is still seen: nothing was sent
			expect(await page.raw.getAttribute('#key', 'type')).toBe('text');
			await write(page, '#amount', right);
			expect(await custom(page, '#amount')).toBe(false);
			await send();
			await page.raw.waitForFunction(() => document.querySelector('#sent')!.textContent !== '');
			expect(await read(page, '#sent')).toBe(`one ${Number(right)}`);
			expect(await page.raw.getAttribute('#key', 'type')).toBe('password');
		} finally {
			await page.close();
		}
	});

	it('takes the person to the first field that is wrong, also with others after it', async () => {
		const page = await open();
		try {
			await write(page, '#second', '1.5');
			await write(page, '#first', '12,50');
			await page.raw.fill('#note', '');
			await page.raw.click('#two button');
			await page.raw.waitForFunction(() => document.activeElement!.id === 'first');
			// It stays there: the browser goes to its own field after the ones that stopped its bubble
			await page.quiet();
			expect(await focused(page)).toBe('first');
			expect(await read(page, '#refused')).toBe('first true|second true|note false');
			expect(await page.raw.locator('#two .t-input.is-error').count()).toBe(2);
			// The second says nothing of its own, and the browser still has something to say of it
			expect(await page.raw.locator('#second').evaluate((one: HTMLInputElement) => one.validationMessage)).not.toBe('');
			await write(page, '#first', '12');
			await page.raw.click('#two button');
			await page.raw.waitForFunction(() => document.activeElement!.id === 'second');
			expect(await read(page, '#sent')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('is sent as it is in a form with novalidate and from a button with formnovalidate', async () => {
		const page = await open();
		try {
			await write(page, '#free', '12,50');
			await page.raw.click('#three button');
			await write(page, '#amount', '12,50');
			await page.raw.click('#draft');
			await page.raw.waitForFunction(() => document.querySelector('#sent')!.textContent!.includes('one'));
			expect(await read(page, '#sent')).toBe('three 12,50|one 12,50');
			expect(await read(page, '#refused')).toBe('');
		} finally {
			await page.close();
		}
	});

	it('does not keep the form for a field that cannot be written in, nor for an error of the product', async () => {
		const page = await open();
		try {
			await page.raw.click('#four button');
			await page.raw.waitForFunction(() => document.querySelector('#sent')!.textContent !== '');
			expect(await page.raw.locator('#still.is-error').count()).toBe(0);
			await page.raw.click('#off');
			await page.raw.click('#four button');
			await page.raw.waitForFunction(() => document.querySelector('#sent')!.textContent!.includes('|'));
			expect(await read(page, '#sent')).toBe('four 5|four null');
			expect(await page.raw.locator('#still.is-error').count()).toBe(0);
			expect(await read(page, '#refused')).toBe('');
			expect(await page.raw.locator('#four .t-help--error').textContent()).toContain('Ese nombre ya existe.');
		} finally {
			await page.close();
		}
	});
});

describe('a comma that is written over a formatted number', () => {
	/** Leaves the field with a number and its format, and selects a part of it. */
	const select = async (page: FixturePage, id: string, written: string, from: number, to: number) => {
		await page.raw.fill(`${id} input`, '');
		await page.raw.click(`${id} input`);
		await page.raw.keyboard.type(written);
		await page.raw.locator(`${id} input`).blur();
		await page.raw.locator(`${id} input`).evaluate((one: HTMLInputElement, [from, to]) => (one.focus(), one.setSelectionRange(from, to)), [from, to]);
	};

	it.each([
		['#transfer', '#amount', '12500', 0, 9, '12,50', '12,50'],
		['#people', '#value', '1250', 0, 5, '1,25', '1,25']
	])('is not read as one of the format when it is pasted (%s)', async (id, output, written, from, to, text, shown) => {
		const page = await openFixture('FieldFixture');
		try {
			await page.raw.fill('#code input', text);
			await page.raw.press('#code input', 'ControlOrMeta+a');
			await page.raw.press('#code input', 'ControlOrMeta+c');
			await select(page, id, written, from, to);
			await page.raw.keyboard.press('ControlOrMeta+v');
			expect([await page.raw.inputValue(`${id} input`), await page.raw.textContent(output)]).toEqual([shown, 'null']);
		} finally {
			await page.close();
		}
	});

	it.each([
		['#people', '#value', '1250', 1, 5, ',5', '1,5'],
		['#transfer', '#amount', '1250', 1, 8, ',50', '1,50']
	])('is not read as one of the format when it is typed (%s)', async (id, output, written, from, to, text, shown) => {
		const page = await openFixture('FieldFixture');
		try {
			await select(page, id, written, from, to);
			await page.raw.keyboard.type(text);
			expect([await page.raw.inputValue(`${id} input`), await page.raw.textContent(output)]).toEqual([shown, 'null']);
		} finally {
			await page.close();
		}
	});

	it.runIf(currentEngine() === 'chromium')('is not read as one of the format when it is composed', async () => {
		const page = await openFixture('FieldFixture');
		try {
			await select(page, '#people', '12500', 2, 6);
			const session = await page.raw.context().newCDPSession(page.raw);
			await session.send('Input.imeSetComposition', { text: ',5', selectionStart: 2, selectionEnd: 2 });
			await session.send('Input.insertText', { text: ',5' });
			expect([await page.raw.inputValue('#people input'), await page.raw.textContent('#value')]).toEqual(['12,5', 'null']);
		} finally {
			await page.close();
		}
	});
});

describe('undo in a field of a number', () => {
	it('does not read what could not be read when it brings it back', async () => {
		const page = await openFixture('FieldFixture');
		try {
			const field = page.raw.locator('#people input');
			await field.fill('');
			await field.click();
			await page.raw.keyboard.type('12,50');
			await field.blur();
			await field.click();
			await page.raw.keyboard.press('End');
			await page.raw.keyboard.type('0');
			expect(await page.raw.textContent('#value')).toBe('12500');
			await field.blur();
			await field.click();
			await page.raw.keyboard.press('ControlOrMeta+z');
			expect([await field.inputValue(), await page.raw.textContent('#value')]).toEqual(['12,50', 'null']);
		} finally {
			await page.close();
		}
	});
});

describe('a form that the product asks about while a person writes', () => {
	const active = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.id);
	const wrong = (page: FixturePage) => page.raw.locator('#live .t-help--error').count();

	it('does not take the focus from what is being written', async () => {
		const page = await openFixture('FieldFormFixture');
		try {
			await page.raw.click('#typed');
			await page.raw.keyboard.type('5');
			await page.raw.click('#other');
			// fixed wait: how fast the person writes
			await page.raw.keyboard.type('abc', { delay: 20 });
			expect([await active(page), await page.raw.inputValue('#other'), await page.raw.inputValue('#typed')]).toEqual(['other', 'abc', '5']);
		} finally {
			await page.close();
		}
	});

	it('says no error of the field that is being written until it is left', async () => {
		const page = await openFixture('FieldFormFixture');
		try {
			await page.raw.click('#typed');
			await page.raw.keyboard.type('1');
			expect(await wrong(page)).toBe(0);
			await page.raw.keyboard.type('5');
			expect([await wrong(page), await page.raw.inputValue('#typed')]).toEqual([0, '15']);
		} finally {
			await page.close();
		}
	});

	it('takes the person to it with Enter in another field, and in the same one', async () => {
		const page = await openFixture('FieldFormFixture');
		try {
			await page.raw.click('#other');
			await page.raw.keyboard.type('a');
			await page.raw.locator('#typed').evaluate((one: HTMLInputElement) => one.focus());
			await page.raw.keyboard.type('1');
			await page.raw.keyboard.press('Enter');
			expect([await active(page), await wrong(page)]).toEqual(['typed', 1]);
			await page.raw.click('#other');
			await page.raw.keyboard.press('Enter');
			expect([await active(page), await wrong(page), await page.raw.textContent('#sent')]).toEqual(['typed', 1, '']);
			// The try is over: asking again does not take the focus
			await page.raw.click('#other');
			await page.raw.keyboard.type('b');
			expect(await active(page)).toBe('other');
		} finally {
			await page.close();
		}
	});
});

describe('a required field with only spaces', () => {
	it.each([['#must', '#needed'], ['#name', '#called']])('is empty for the browser on leaving it and with Enter, so its form is not sent (%s)', async (form, id) => {
		const page = await openFixture('FieldFormFixture');
		try {
			await page.raw.click(id);
			await page.raw.keyboard.type('  ');
			await page.raw.keyboard.press('Enter');
			expect([await page.raw.textContent('#sent'), await page.raw.inputValue(id)]).toEqual(['', '']);
			await page.raw.keyboard.type('  ');
			await page.raw.click(`${form} button`);
			expect([await page.raw.textContent('#sent'), await page.raw.inputValue(id)]).toEqual(['', '']);
			await page.raw.locator(id).evaluate((one: HTMLInputElement) => one.focus());
			await page.raw.keyboard.type(' 5');
			await page.raw.click(`${form} button`);
			await page.raw.waitForFunction(() => document.querySelector('#sent')!.textContent !== '');
		} finally {
			await page.close();
		}
	});
});
