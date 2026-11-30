import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
const closed = (page: Awaited<ReturnType<typeof openFixture>>) =>
	page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);

describe('Sheet without a straight cut', () => {
	const below = () => {
		const s = getComputedStyle(document.querySelector('.t-sheet')!, '::after');
		return { content: s.content, top: s.top, height: s.height, background: s.backgroundColor, shadow: s.boxShadow };
	};

	it('carries its own surface from 1 px above its bottom edge on a phone, and not on a desktop', async () => {
		const phoneSheet = await openFixture('SheetFixture', phone);
		try {
			const sheet = await phoneSheet.rect('.t-sheet');
			const after = await phoneSheet.evaluate(below);
			expect(after.content).not.toBe('none');
			expect(parseFloat(after.top)).toBeCloseTo(sheet.height - 1, 0);
			expect(parseFloat(after.height)).toBeCloseTo(sheet.height, 0);
			expect(after.background).not.toBe('rgba(0, 0, 0, 0)');
		} finally {
			await phoneSheet.close();
		}
		const desktop = await openFixture('SheetFixture', { width: 1280, height: 800 });
		try {
			const after = await desktop.evaluate(below);
			expect(after.content).toBe('none');
		} finally {
			await desktop.close();
		}
	});

	it('in dark has no lines on its sides: the veil already separates it', async () => {
		const page = await openFixture('SheetFixture', { ...phone, theme: 'dark' });
		try {
			const { shadow } = await page.evaluate(below);
			expect(shadow).toBe('none');
		} finally {
			await page.close();
		}
	});
});

describe('Sheet with a finger', () => {
	it('follows the finger from the handle', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const grab = await page.rect('.t-sheet .grab');
			const at = { x: grab.left + grab.width / 2, y: grab.top + grab.height / 2 };
			const finger = await page.finger();
			await finger.down(at);
			await finger.move({ x: at.x, y: at.y + 40 });
			await finger.move({ x: at.x, y: at.y + 80 });
			// A medium sheet sits a third of the screen less 24 down, and follows the finger from there.
			await page.raw.waitForFunction(() => Math.abs(parseFloat(getComputedStyle(document.querySelector('.t-sheet')!).transform.split(', ')[5]) - (760 / 3 - 24 + 80)) < 1);
			await finger.up();
		} finally {
			await page.close();
		}
	});

	it('closes when the finger drags the header down', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('expands when the finger drags the header up', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top - 140 });
			expect(await page.attribute('.t-sheet', 'class')).toContain('t-sheet--full');
		} finally {
			await page.close();
		}
	});

	it.skipIf(!nativeTouch())('scrolls its content with the finger instead of moving an expanded sheet', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top - 140 });
			await page.raw.waitForFunction(() => {
				const sheet = document.querySelector('.t-sheet')!;
				return sheet.getAnimations().length === 0 && Math.abs(sheet.getBoundingClientRect().top - 24) < 1;
			});
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.swipe({ x, y: body.top + 300 }, { x, y: body.top + 40 });
			expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBeGreaterThan(100);
			expect(await closed(page)).toBe(false);
			expect((await page.style('.t-sheet', ['transform'])).transform).toBe('matrix(1, 0, 0, 1, 0, 0)');
		} finally {
			await page.close();
		}
	});

	it('drags the sheet when the finger pulls down on its content scrolled to the top', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.swipe({ x, y: body.top + 20 }, { x, y: body.top + 360 });
			expect(await closed(page)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('a tall sheet on desktop', () => {
	it('fits inside the window, with the body scrolling and the close button in view', async () => {
		const page = await openFixture('SheetFixture', { width: 1280, height: 720 });
		try {
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet')!.getAnimations().length === 0);
			const sheet = await page.rect('.t-sheet');
			expect(sheet.height).toBeLessThanOrEqual(720 - 48 + 0.5);
			expect(sheet.top).toBeGreaterThanOrEqual(0);
			expect(sheet.bottom).toBeLessThanOrEqual(720);
			const close = await page.rect('.t-sheet-head .t-iconbtn');
			expect(close.top).toBeGreaterThanOrEqual(0);
			expect(close.bottom).toBeLessThanOrEqual(720);
			const body = await page.evaluate(() => {
				const element = document.querySelector('.t-sheet > .body') as HTMLElement;
				return { scrolls: element.scrollHeight > element.clientHeight, overflow: getComputedStyle(element).overflowY };
			});
			expect(body).toEqual({ scrolls: true, overflow: 'auto' });
		} finally {
			await page.close();
		}
	});
});

describe('Sheet with a check', () => {
	it('submits with Enter in a single-line field, as it does when the check is pressed', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700 });
		try {
			const submitted = () => page.evaluate(() => (window as unknown as { __submitted: number }).__submitted);
			await page.raw.click('#name');
			await page.raw.keyboard.type('Ana');
			await page.raw.keyboard.press('Enter');
			expect(await submitted()).toBe(1);
			await page.raw.click('.t-sheet-head .t-iconbtn--primary');
			expect(await submitted()).toBe(2);
		} finally {
			await page.close();
		}
	});

	it('keeps the body as the sheet\'s own flex item, with the form owning the check without a box of its own', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700 });
		try {
			expect(await page.evaluate(() => getComputedStyle(document.querySelector('.t-sheet > form')!).display)).toBe('contents');
			const body = await page.rect('.t-sheet .body');
			const sheet = await page.rect('.t-sheet');
			expect(Math.round(body.width)).toBe(Math.round(sheet.width));
		} finally {
			await page.close();
		}
	});

	for (const theme of behaviorThemes) {
		it(`draws the check over the accent with no shadow, and no fixed action, in ${theme}`, async () => {
			const page = await openFixture('SheetFormFixture', { theme, width: 390, height: 700 });
			try {
				const check = await page.style('.t-sheet-head .t-iconbtn--primary', ['backgroundColor', 'boxShadow', 'width', 'height']);
				expect(check.backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
				expect(check.boxShadow).toBe('none');
				expect([check.width, check.height]).toEqual(['44px', '44px']);
				expect(await page.evaluate<number>(`document.querySelectorAll('.t-sheet .t-btn').length`)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it(`reserves no room under the body for an action, as a sheet without a check, in ${theme}`, async () => {
			const withCheck = await openFixture('SheetFormFixture', { theme, width: 390, height: 700, touch: true });
			const without = await openFixture('SheetFixture', { theme, width: 390, height: 700, touch: true });
			try {
				const padding = (page: typeof withCheck) => page.style('.t-sheet .body', ['paddingBottom', 'marginBottom']);
				expect(await padding(withCheck)).toEqual(await padding(without));
			} finally {
				await withCheck.close();
				await without.close();
			}
		});
	}
});

describe('Sheet with an action in its head', () => {
	const action = '.t-sheet-head [aria-label="Share"]';
	const ran = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => (window as unknown as { __ran: number }).__ran);

	for (const theme of behaviorThemes) {
		for (const width of [390, 1280]) {
			it(`draws it as an icon button like close, on the right of the title, and runs it, at ${width} in ${theme}`, async () => {
				const page = await openFixture('SheetHeadActionFixture', { theme, width, height: 700, touch: width === 390 });
				try {
					await page.raw.locator(action).waitFor({ state: 'visible' });
					await page.raw.waitForTimeout(600);
					const [button, title, close] = [await page.rect(action), await page.rect('.t-sheet-head h4'), await page.rect('.t-sheet-head [aria-label="Close"]')];
					expect([Math.round(button.width), Math.round(button.height)]).toEqual([44, 44]);
					expect(button.left).toBeGreaterThanOrEqual(title.right);
					expect(Math.round(button.top)).toBe(Math.round(close.top));
					const look = (selector: string) => page.style(selector, ['backgroundColor', 'color', 'borderRadius']);
					await page.raw.mouse.move(1, 699);
					expect(await look(action)).toEqual(await look('.t-sheet-head [aria-label="Close"]'));
					if (width === 390) await page.raw.tap(action);
					else await page.raw.click(action);
					expect(await ran(page)).toBe(1);
					expect(await page.raw.locator('.t-sheet').count()).toBe(1);
				} finally {
					await page.close();
				}
			});
		}
	}
});

describe('Sheet with its check disabled', () => {
	const sent = (page: Awaited<ReturnType<typeof openFixture>>) => page.evaluate(() => (window as unknown as { __sent: string[] }).__sent);
	const check = '.t-sheet-head .t-iconbtn--primary';

	it('sends nothing with a tap or with Enter in a single-line field, also with formaction, until it is enabled', async () => {
		const page = await openFixture('SheetOffFixture', { width: 390, height: 700 });
		try {
			// A required field left empty: a disabled check does not even ask the browser to validate it
			await page.evaluate(() => document.addEventListener('invalid', () => (window as unknown as { __sent: string[] }).__sent.push('invalid'), true));
			await page.raw.click('#name');
			await page.raw.keyboard.press('Enter');
			await page.raw.click(check, { force: true });
			expect(await sent(page)).toEqual([]);
			await page.raw.fill('#name', 'Ana');
			await page.raw.click('#name');
			await page.raw.keyboard.press('Enter');
			expect(await sent(page)).toEqual([]);
			await page.evaluate(() => (window as unknown as { __enable: () => void }).__enable());
			await page.raw.click('#name');
			await page.raw.keyboard.press('Enter');
			await page.raw.click(check);
			expect(await sent(page)).toEqual(['Save /save', 'Save /save']);
		} finally {
			await page.close();
		}
	});

	it('leaves the other submit buttons of the body sending as always, with their own formaction too', async () => {
		const page = await openFixture('SheetOffFixture', { width: 390, height: 700 });
		try {
			await page.raw.fill('#name', 'Ana');
			await page.raw.click(check, { force: true });
			await page.raw.click('.t-sheet .body button:text("Preview")');
			await page.raw.click('.t-sheet .body button:text("Remove")');
			expect(await sent(page)).toEqual(['Preview /save', 'Remove /remove']);
		} finally {
			await page.close();
		}
	});
});

describe('Sheet that is saving', () => {
	for (const theme of behaviorThemes) {
		it(`draws the indicator of the check in the color of the check, 20 px, after 300 ms, in ${theme}`, async () => {
			const page = await openFixture('SheetFormFixture', { theme, width: 390, height: 700, props: { busy: true } });
			try {
				await page.raw.waitForSelector('.t-sheet-head .t-spin');
				const color = (await page.style('.t-sheet-head .t-iconbtn--primary', ['color'])).color;
				const spin = await page.style('.t-sheet-head .t-spin', ['borderTopColor', 'width']);
				expect(spin.borderTopColor).toBe(color);
				expect(spin.width).toBe('20px');
				const check = await page.rect('.t-sheet-head .t-iconbtn--primary');
				expect([Math.round(check.width), Math.round(check.height)]).toEqual([44, 44]);
			} finally {
				await page.close();
			}
		});
	}

	it('does not submit again with Enter while it is busy', async () => {
		const page = await openFixture('SheetFormFixture', { width: 390, height: 700, props: { busy: true } });
		try {
			await page.raw.click('#name');
			await page.raw.keyboard.press('Enter');
			await page.raw.click('.t-sheet-head .t-iconbtn--primary', { force: true });
			expect(await page.evaluate(() => (window as unknown as { __submitted: number }).__submitted)).toBe(0);
		} finally {
			await page.close();
		}
	});
});
