import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const BUTTON = 'button[aria-haspopup="dialog"]';
const WRAP = '.t-popover-wrap';

const start = (props: Record<string, string> = {}, options: OpenOptions = {}) => openFixture('PopoverFixture', { width: 1000, height: 800, props, ...options });
const said = (page: FixturePage, id: string) => page.raw.textContent(`#${id}`);
const shown = (page: FixturePage, at = 0) => page.raw.evaluate(([wrap, at]) => !document.querySelectorAll(wrap as string)[at as number].classList.contains('is-closed'), [WRAP, at]);
const until = async (page: FixturePage, open: boolean, at = 0) => {
	await expect.poll(() => shown(page, at)).toBe(open);
	await page.settled();
};
const open = async (page: FixturePage) => {
	await page.raw.locator(BUTTON).first().click();
	await until(page, true);
};
/** Whether something of a selector has the focus. */
const focused = (page: FixturePage, selector: string) => page.raw.evaluate((selector) => document.activeElement!.matches(selector), selector);
const back = (page: FixturePage) => expect.poll(() => focused(page, `div:has(>${WRAP})>button:has(#says)`)).toBe(true);

describe('the focus of a popover', () => {
	it.each([
		{ inside: 'switches', takes: '.t-popover .t-switch' },
		{ inside: 'field', takes: '#name' },
		{ inside: 'text', takes: '.t-popover' }
	])('goes to the first control of its content, or to the box ($inside), past its head', async ({ inside, takes }) => {
		const page = await start({ inside, zones: '1' });
		try {
			await open(page);
			expect(await focused(page, takes)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('does not move the page', async () => {
		const page = await start({ y: '900' });
		try {
			await page.scrollTo(400);
			await open(page);
			expect(await page.raw.evaluate(() => scrollY)).toBe(400);
		} finally {
			await page.close();
		}
	});

	it.each(['Tab', 'Shift+Tab'])('goes on where it was going with %s out of the box, which closes', async (key) => {
		const page = await start({ inside: 'text' });
		try {
			await page.raw.focus(BUTTON);
			await page.raw.keyboard.press('Enter');
			await until(page, true);
			await page.raw.keyboard.press(key);
			// Back, it goes by its own button first
			if (key !== 'Tab') {
				expect(await shown(page)).toBe(true);
				await page.raw.keyboard.press(key);
			}
			await until(page, false);
			expect(await focused(page, key === 'Tab' ? '#far' : '#before')).toBe(true);
			expect(await said(page, 'asked')).toBe('outside');
		} finally {
			await page.close();
		}
	});

	it('goes back to its button when the product closes it from inside', async () => {
		const page = await start({ zones: '1' });
		try {
			await open(page);
			await page.raw.click('#save');
			await until(page, false);
			await back(page);
			expect(await said(page, 'asked')).toBe('');
		} finally {
			await page.close();
		}
	});
});

describe('a popover that is open', () => {
	it('stays open while what is in it is used', async () => {
		const page = await start();
		try {
			await open(page);
			await page.raw.locator('.t-popover .t-switch').first().click();
			await page.raw.locator('.t-popover .t-line').last().click();
			expect([await said(page, 'mail'), await shown(page)]).toEqual(['false', true]);
		} finally {
			await page.close();
		}
	});

	it('stays open when the control that has the focus goes', async () => {
		const page = await start({ inside: 'field' });
		try {
			await open(page);
			await page.raw.evaluate(() => (window as unknown as { __first: (there: boolean) => void }).__first(false));
			await page.raw.waitForSelector('#name', { state: 'detached' });
			expect(await shown(page)).toBe(true);
			await page.raw.keyboard.press('Escape');
			await until(page, false);
			await back(page);
		} finally {
			await page.close();
		}
	});

	it('closes when its button is pressed again', async () => {
		const page = await start();
		try {
			await open(page);
			await page.raw.click(BUTTON);
			await until(page, false);
			await back(page);
		} finally {
			await page.close();
		}
	});

	it.each([false, true])('closes with a press out of it, and the focus goes back to its button (finger: %s)', async (touch) => {
		const page = await start({ x: '180', side: 'top' }, { touch, width: 390 });
		try {
			await open(page);
			await (touch ? page.raw.tap('#empty') : page.raw.click('#empty'));
			await until(page, false);
			await back(page);
			expect(await said(page, 'asked')).toBe('outside');
		} finally {
			await page.close();
		}
	});

	it('leaves the next press alone when the one that closed it never came to be one of a mouse', async () => {
		const page = await start({ box: 'page' }, { touch: true });
		try {
			await open(page);
			// A finger held down on a text may lift with no `mousedown` after it
			await page.raw.evaluate(() => {
				for (const type of ['pointerdown', 'pointerup']) document.getElementById('empty')!.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 9, pointerType: 'touch', isPrimary: true }));
			});
			await expect.poll(() => said(page, 'open')).toBe('false');
			await page.settled();
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			const at = await page.rect('#empty');
			await page.raw.touchscreen.tap(at.left + 20, at.top + 10);
			await page.raw.waitForTimeout(100); // fixed wait: a focus that must not move
			expect(await focused(page, 'body')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it.each([false, true])('goes alone with a press on the veil of its sheet (finger: %s)', async (touch) => {
		const page = await start({ box: 'sheet' }, { touch, width: 390 });
		try {
			await open(page);
			await (touch ? page.raw.touchscreen.tap(20, 20) : page.raw.mouse.click(20, 20));
			await until(page, false);
			expect(await said(page, 'layer')).toBe('true');
		} finally {
			await page.close();
		}
	});

	it.each([false, true])('leaves the focus in the field that was pressed (finger: %s)', async (touch) => {
		const page = await start({ x: '180', side: 'top' }, { touch, width: 390 });
		try {
			await open(page);
			await (touch ? page.raw.tap('#far') : page.raw.click('#far'));
			await until(page, false);
			await expect.poll(() => focused(page, '#far')).toBe(true);
			await page.raw.waitForTimeout(100); // fixed wait: the button must not take the focus back later
			expect(await focused(page, '#far')).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('closes with Escape, and the focus goes back to its button', async () => {
		const page = await start();
		try {
			await open(page);
			await page.raw.keyboard.press('Escape');
			await until(page, false);
			await back(page);
			expect(await said(page, 'asked')).toBe('escape');
		} finally {
			await page.close();
		}
	});

	it('stays open when the product says so, also with the focus out of it', async () => {
		const page = await start({ keep: '1', side: 'top' });
		try {
			await open(page);
			await page.raw.keyboard.press('Escape');
			await page.raw.click('#empty');
			await page.raw.click('#far');
			expect(await focused(page, '#far')).toBe(true);
			await page.raw.keyboard.press('Escape');
			expect(await shown(page)).toBe(true);
			expect(await said(page, 'asked')).toMatch(/^escape outside outside( outside)? escape$/);
		} finally {
			await page.close();
		}
	});
});

describe('a popover in a layer', () => {
	it.each(['sheet', 'dialog'])('is the only one that Escape closes in a %s, also with the focus out of it', async (box) => {
		for (const keep of ['', '1']) {
			const page = await start({ box, keep }, { width: 600 });
			try {
				await open(page);
				await page.raw.keyboard.press('Escape');
				expect(await said(page, 'layer')).toBe('true');
				if (keep) {
					await page.raw.focus('#beside');
					await page.raw.keyboard.press('Escape');
					expect([await shown(page), await said(page, 'layer')]).toEqual([true, 'true']);
					continue;
				}
				await until(page, false);
				await back(page);
				await page.raw.keyboard.press('Escape');
				await expect.poll(() => said(page, 'layer')).toBe('false');
			} finally {
				await page.close();
			}
		}
	});

	it('closes alone with a press on the veil', async () => {
		const page = await start({ box: 'dialog' }, { width: 600 });
		try {
			await open(page);
			await page.raw.mouse.click(5, 5);
			await until(page, false);
			expect(await said(page, 'layer')).toBe('true');
			await back(page);
		} finally {
			await page.close();
		}
	});

	it('takes the tap on its field with a finger in a sheet, and what is written stays', async () => {
		const page = await start({ box: 'sheet', inside: 'field' }, { width: 390, touch: true });
		try {
			await page.raw.tap(BUTTON);
			await until(page, true);
			await page.raw.evaluate(() => (document.activeElement as HTMLElement).blur());
			await page.raw.tap('#name');
			await page.raw.waitForTimeout(300); // fixed wait: the sheet takes its body away for a frame, and the box must not close after it
			expect([await shown(page), await focused(page, '#name')]).toEqual([true, true]);
			await page.raw.keyboard.type('!');
			expect(await page.raw.inputValue('#name')).toContain('!');
		} finally {
			await page.close();
		}
	});
});

describe('two popovers', () => {
	it.each(['finger', 'keyboard', 'product'])('are never open at once, opened with the %s, whatever the first one asks', async (by) => {
		const page = await start({ keep: '1', side: 'top' });
		try {
			await open(page);
			if (by === 'finger') await page.raw.click('#another');
			else if (by === 'keyboard') {
				await page.raw.focus('button:has(#another)');
				await page.raw.keyboard.press('Enter');
			} else await page.raw.evaluate(() => (window as unknown as { __other: (open: boolean) => void }).__other(true));
			await until(page, true, 1);
			expect(await shown(page, 0)).toBe(false);
			expect(await said(page, 'open')).toBe('false');
			await expect.poll(() => focused(page, '#in-other')).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('what opens inside a popover', () => {
	const pieces = [
		{ name: 'a menu', opens: '.t-popover button[aria-label="Opciones"]', there: '.t-popover .t-menu-wrap:not(.is-closed) [role="menuitem"]' },
		{ name: 'a date', opens: '.t-popover .t-date', there: '.t-popover .t-cal' },
		{ name: 'a list to write in', opens: '.t-popover .t-autocomplete input', there: '.t-popover .t-autocomplete [role="option"]' },
		{ name: 'a question', opens: '#ask', there: '#answer' }
	];
	it.each(['page', 'sheet', 'plain'].flatMap((box) => pieces.flatMap((one) => (one.name === 'a question' ? [{ ...one, box, loose: '' }, { ...one, box, loose: '1' }] : [{ ...one, box, loose: '' }]))))('$name does not close it and goes first with Escape (on a $box, out of it: $loose)', async ({ opens, there, box, loose }) => {
		const page = await start({ inside: 'pieces', box, loose, y: '20' });
		try {
			await open(page);
			await page.raw.click(opens);
			await page.raw.locator(there).first().waitFor();
			await page.settled();
			await page.raw.waitForTimeout(100); // fixed wait: the box must not close after the other one opened
			expect(await shown(page)).toBe(true);
			// It is over the box, where it can be pressed
			expect(await page.raw.locator(there).first().evaluate((one) => {
				const { left, top, width, height } = one.getBoundingClientRect();
				return one.contains(document.elementFromPoint(left + width / 2, top + height / 2));
			})).toBe(true);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction((there) => { const one = document.querySelector(there); return !one || !one.checkVisibility({ visibilityProperty: true }); }, there);
			await page.settled();
			expect(await shown(page)).toBe(true);
			expect(await focused(page, '.t-popover *')).toBe(true);
			await page.raw.keyboard.press('Escape');
			await until(page, false);
			await back(page);
		} finally {
			await page.close();
		}
	});

	it('a tooltip goes first with Escape, and the list of a select does not close it', async () => {
		const page = await start({ inside: 'pieces' });
		try {
			await open(page);
			await page.raw.focus('.t-popover .t-iconbtn');
			await page.raw.hover('.t-popover [aria-label="Descargar"]');
			await page.raw.waitForFunction(() => document.querySelector<HTMLElement>('.t-popover .t-tip')!.style.visibility === 'visible');
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => document.querySelector<HTMLElement>('.t-popover .t-tip')!.style.visibility === 'hidden');
			expect(await shown(page)).toBe(true);
			await page.raw.click('.t-popover select');
			await page.raw.waitForFunction(() => document.querySelector('.t-popover select')!.matches(':open'));
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction(() => !document.querySelector('.t-popover select')!.matches(':open'));
			expect(await shown(page)).toBe(true);
			await page.raw.keyboard.press('Escape');
			await until(page, false);
		} finally {
			await page.close();
		}
	});

	it('answers a press in a question without closing the box', async () => {
		for (const box of ['page', 'sheet']) for (const loose of ['', '1']) {
			const page = await start({ inside: 'pieces', loose, box });
			try {
				await open(page);
				await page.raw.click('#ask');
				await page.settled();
				await page.raw.click('#answer');
				await page.raw.waitForSelector('#answer', { state: 'detached' });
				await expect.poll(() => focused(page, '#ask'), `${box} ${loose}`).toBe(true);
				expect(await shown(page), `${box} ${loose}`).toBe(true);
				await expect.poll(() => page.style(WRAP, ['opacity'])).toEqual({ opacity: '1' });
			} finally {
				await page.close();
			}
		}
	});
});

describe('a popover open from the start', () => {
	it.each(['page', 'dialog'])('is seen next to its button, with the focus in it, on a %s', async (box) => {
		const page = await start({ start: '1', box });
		try {
			await until(page, true);
			const [button, seen] = [await page.rect(BUTTON), await page.rect('.t-popover')];
			expect(seen.top - button.bottom).toBeCloseTo(8, 0);
			await expect.poll(() => focused(page, '.t-popover .t-switch')).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('popovers that open from others', () => {
	const nest = (props: Record<string, string> = {}) => openFixture('PopoverNestFixture', { width: 1000, height: 800, props });
	const opened = (page: FixturePage, which: string) => expect.poll(() => said(page, 'open')).toBe(which);
	const press = async (page: FixturePage, id: string, which: string) => {
		await page.raw.click(`button:has(>#${id})`);
		await opened(page, which);
		await page.settled();
	};

	it.each([true, false])('all close when one out of them opens, though the first one asks to stay (the inner one closed before: %s)', async (before) => {
		const page = await nest({ keep: '1' });
		try {
			await press(page, 'a', 'a');
			await press(page, 'b', 'a b');
			if (before) {
				await page.raw.keyboard.press('Escape');
				await opened(page, 'a');
			}
			await page.raw.focus('button:has(>#c)');
			await page.raw.keyboard.press('Enter');
			await opened(page, 'c');
		} finally {
			await page.close();
		}
	});

	it('stay as they were under a dialog in which another one opened, and the focus goes back into them', async () => {
		const page = await nest();
		try {
			await press(page, 'a', 'a');
			await page.raw.click('#ask');
			await page.settled();
			await press(page, 'd', 'a d');
			await page.raw.keyboard.press('Escape');
			await opened(page, 'a');
			await page.raw.click('#done');
			await page.raw.waitForSelector('#done', { state: 'hidden' });
			await expect.poll(() => focused(page, '#ask')).toBe(true);
			await opened(page, 'a');
		} finally {
			await page.close();
		}
	});
});
