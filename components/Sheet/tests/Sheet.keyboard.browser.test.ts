import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
// What the keyboard of a phone covers at the bottom of the screen.
const KEYS = 320;
type Page = Awaited<ReturnType<typeof openFixture>>;
type Box = { top: number; bottom: number; height: number };

const settle = (page: Page) =>
	page.raw.waitForFunction(() => [...document.querySelectorAll('.t-sheet')].every((one) => one.getAnimations().length === 0));
const frame = (page: Page) => page.raw.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
const box = async (page: Page, selector: string): Promise<Box> => {
	const { top, bottom, height } = await page.rect(selector);
	return { top: Math.round(top), bottom: Math.round(bottom), height: Math.round(height) };
};

async function open(size: 'full' | 'half', withSection = false) {
	const page = await openFixture('SheetKeyboardFixture', { ...phone, props: { size } });
	await page.raw.waitForSelector('.t-sheet');
	await settle(page);
	if (withSection) {
		// Opened with the keyboard, so its field has the focus: a tap leaves the field of the section without it
		await page.raw.focus('#open-section');
		await page.raw.keyboard.press('Enter');
		await page.raw.waitForSelector('#k-inside', { state: 'visible' });
		await settle(page);
	}
	return page;
}

/** The sheet does not move or change its height as the keyboard opens, changes and closes, and its head stays in sight. */
async function stays(page: Page) {
	// The keyboard opens for a field that takes text
	await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-sheet:last-of-type input')?.focus({ preventScroll: true }));
	const before = await box(page, '.t-sheet');
	const veil = await box(page, '.t-veil');
	await page.cutViewport({ height: 760 - KEYS });
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
	expect(await box(page, '.t-veil')).toEqual(veil);
	const head = await box(page, '.t-sheet-head');
	expect(head.top).toBeGreaterThanOrEqual(0);
	expect(head.bottom).toBeLessThanOrEqual(760 - KEYS);
	for (const button of await page.raw.locator('.t-sheet-head button').all()) {
		const one = (await button.boundingBox())!;
		expect(one.y).toBeGreaterThanOrEqual(0);
		expect(one.y + one.height).toBeLessThanOrEqual(760 - KEYS);
	}
	// Another keyboard, and Safari shrinking the layout viewport and scrolling the view as it does on the iPhone
	await page.cutViewport({ height: 760 - KEYS - 40, offsetTop: 80, innerHeight: 760 - KEYS + 40 });
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
	expect(await box(page, '.t-veil')).toEqual(veil);
	await page.cutViewport();
	await frame(page);
	expect(await box(page, '.t-sheet')).toEqual(before);
}

describe('a sheet on a phone with the keyboard open', () => {
	it('keeps an extended sheet in its place and at its height, with its whole head in sight', async () => {
		const page = await open('full');
		try {
			expect((await box(page, '.t-sheet')).top).toBe(24);
			await stays(page);
		} finally {
			await page.close();
		}
	});

	it('expands a medium sheet when the keyboard opens, then keeps it in its place and at that height', async () => {
		const page = await open('half');
		try {
			expect((await box(page, '.t-sheet')).top).toBeGreaterThan(200);
			await page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-sheet input')?.focus({ preventScroll: true }));
			await page.cutViewport({ height: 760 - KEYS });
			await frame(page);
			await settle(page);
			expect((await box(page, '.t-sheet')).top).toBe(24);
			await page.cutViewport();
			await frame(page);
			await stays(page);
		} finally {
			await page.close();
		}
	});

	it('keeps a section open over the sheet in its place and at its height', async () => {
		const page = await open('full', true);
		try {
			await stays(page);
		} finally {
			await page.close();
		}
	});
});

/** The field is whole between the head of the sheet and the top of the keyboard, and the page behind did not move. */
async function inSight(page: Page, field: string, scrolled: number) {
	await page.raw.waitForFunction(
		({ field, end }) => {
			const one = document.querySelector(field)!.getBoundingClientRect();
			const head = document.querySelector('.t-sheet-head')!.getBoundingClientRect();
			return one.top >= head.bottom && one.bottom <= end;
		},
		{ field, end: 760 - KEYS },
		{ timeout: 2000 }
	);
	expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
}

describe('the body of a sheet with the keyboard open', () => {
	it('makes room for the keyboard and scrolls only itself to show the field being typed in, also when the focus moves', async () => {
		const page = await open('full');
		try {
			const body = '.t-sheet .body';
			const pad = async () => parseFloat((await page.style(body, ['paddingBottom'])).paddingBottom);
			expect(await pad()).toBe(0);
			const scrolled = await page.evaluate(() => window.scrollY);
			await page.raw.focus('#k-number');
			await page.cutViewport({ height: 760 - KEYS });
			expect(await pad()).toBe(KEYS);
			await inSight(page, '#k-number', scrolled);
			// The arrows of the keyboard move the focus to another field: it shows too
			await page.raw.focus('#k-text');
			await inSight(page, '#k-text', scrolled);
			await page.raw.focus('#k-number');
			await inSight(page, '#k-number', scrolled);
			// The body still scrolls to its last element above the keyboard
			await page.raw.evaluate(() => {
				const one = document.querySelector('.t-sheet .body')!;
				one.scrollTop = one.scrollHeight;
			});
			expect((await page.rect('#open-section')).bottom).toBeLessThanOrEqual(760 - KEYS);
			await page.cutViewport();
			expect(await pad()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('leaves the body where the person scrolled it when the visible screen only moves', async () => {
		const page = await open('full');
		try {
			const scrolled = await page.evaluate(() => window.scrollY);
			await page.raw.focus('#k-number');
			await page.cutViewport({ height: 760 - KEYS });
			await inSight(page, '#k-number', scrolled);
			// Once the body has finished bringing the field, the person scrolls it up, to the image, and the field is out of sight
			await still(page.raw, '#k-number');
			await page.raw.evaluate(() => (document.querySelector('.t-sheet .body')!.scrollTop = 0));
			// The view moves with the same keyboard: nothing to bring
			await page.cutViewport({ height: 760 - KEYS });
			await frame(page);
			await new Promise((resolve) => setTimeout(resolve, 600));
			expect(await page.evaluate(() => document.querySelector('.t-sheet .body')!.scrollTop)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('does the same in a medium sheet and in a section', async () => {
		for (const [size, section, field] of [['half', false, '#k-number'], ['full', true, '#k-inside']] as const) {
			const page = await open(size, section);
			try {
				const scrolled = await page.evaluate(() => window.scrollY);
				await page.raw.focus(field);
				await page.cutViewport({ height: 760 - KEYS });
				await inSight(page, field, scrolled);
			} finally {
				await page.close();
			}
		}
	});
});

/** A finger that touches the middle of what `selector` names and lifts without moving. */
async function tap(page: Page, selector: string) {
	const { left, top, width, height } = await page.rect(selector);
	const finger = await page.finger();
	await finger.down({ x: left + width / 2, y: top + height / 2 });
	await finger.up();
}

/** What the page heard: whether each touch was cancelled, and the options each focus was given. */
const listen = (page: Page) =>
	page.raw.evaluate(() => {
		const heard = ((window as unknown as { __heard: unknown[] }).__heard = []) as unknown[];
		for (const type of ['touchend', 'touchmove']) window.addEventListener(type, (event) => heard.push([type, event.defaultPrevented]));
		const focus = HTMLElement.prototype.focus;
		HTMLElement.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
			heard.push(['focus', this.id, !!options?.preventScroll]);
			return focus.call(this, options);
		};
	});
const heard = (page: Page) => page.evaluate(() => (window as unknown as { __heard: unknown[] }).__heard);

describe('the page behind a sheet while typing', () => {
	it('gives the focus to a field that is tapped with no scroll of the view, and leaves the body as it was', async () => {
		const page = await open('full');
		try {
			await listen(page);
			const scrolled = await page.evaluate(() => window.scrollY);
			await tap(page, '#k-text');
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-text');
			expect(await heard(page)).toEqual([['focus', 'k-text', true], ['touchend', true]]);
			await frame(page);
			expect(await page.evaluate(() => (document.querySelector('.t-sheet .body') as HTMLElement).style.transform)).toBe('');
			expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
		} finally {
			await page.close();
		}
	});

	it('lets the cursor move in the field already being typed in: that tap is the browser’s', async () => {
		const page = await open('full');
		try {
			await page.raw.focus('#k-text');
			// Being typed in: the keyboard is open
			await page.cutViewport({ height: 760 - KEYS });
			// The body brings the field into sight: the tap goes where the field ends
			await still(page.raw, '#k-text');
			await listen(page);
			await tap(page, '#k-text');
			expect(await heard(page)).toEqual([['touchend', false]]);
		} finally {
			await page.close();
		}
	});

	it('stops a finger that moves outside the body while the keyboard is open, and not one in the body', async () => {
		const page = await open('full');
		try {
			await page.raw.focus('#k-text');
			await page.cutViewport({ height: 760 - KEYS });
			await still(page.raw, '#k-area');
			await listen(page);
			// Up, so the finger in the body scrolls it and does not pull the sheet down
			const drag = async (selector: string) => {
				const { left, top, width } = await page.rect(selector);
				const finger = await page.finger();
				await finger.down({ x: left + width / 2, y: top + 40 });
				await finger.move({ x: left + width / 2, y: top + 8 });
				await finger.up();
			};
			await drag('.t-sheet-head h4');
			await drag('#k-area');
			const moves = ((await heard(page)) as [string, boolean][]).filter(([type]) => type === 'touchmove');
			expect(moves).toEqual([['touchmove', true], ['touchmove', false]]);
		} finally {
			await page.close();
		}
	});

	it('stops a finger that moves outside the body from the tap on a field, before the keyboard is measured', async () => {
		const page = await open('full');
		try {
			// The tap gives the focus to the field, and the viewport is not cut yet: the keyboard is still opening
			await tap(page, '#k-text');
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-text');
			await frame(page);
			await listen(page);
			const drag = async (selector: string) => {
				const { left, top, width } = await page.rect(selector);
				const finger = await page.finger();
				await finger.down({ x: left + width / 2, y: top + 40 });
				await finger.move({ x: left + width / 2, y: top + 8 });
				await finger.up();
			};
			await drag('.t-sheet-head h4');
			await drag('#k-area');
			const moves = ((await heard(page)) as [string, boolean][]).filter(([type]) => type === 'touchmove');
			expect(moves).toEqual([['touchmove', true], ['touchmove', false]]);
		} finally {
			await page.close();
		}
	});

	it('brings a field tapped with the keyboard open without first scrolling the body away from it', async () => {
		const page = await open('full');
		try {
			await page.raw.focus('#k-text');
			await page.cutViewport({ height: 760 - KEYS });
			const scrolled = await page.evaluate(() => window.scrollY);
			await inSight(page, '#k-text', scrolled);
			await still(page.raw, '#k-number');
			await page.raw.evaluate(() => {
				const asked = ((window as unknown as { __asked: number[] }).__asked = []);
				const scrollBy = Element.prototype.scrollBy;
				Element.prototype.scrollBy = function (this: Element, ...args: unknown[]) {
					const first = args[0] as ScrollToOptions | number;
					asked.push(typeof first === 'number' ? (args[1] as number) : (first.top ?? 0));
					return (scrollBy as (...rest: unknown[]) => void).apply(this, args);
				};
			});
			await tap(page, '#k-number');
			await inSight(page, '#k-number', scrolled);
			const asked = await page.evaluate(() => (window as unknown as { __asked: number[] }).__asked);
			for (const by of asked) expect(Math.abs(by)).toBeLessThan(760);
		} finally {
			await page.close();
		}
	});

	it('lets a finger move in a layer opened over the sheet while the keyboard is open', async () => {
		const page = await open('full');
		try {
			await page.raw.focus('#k-text');
			await page.cutViewport({ height: 760 - KEYS });
			// A layer of its own (a palette, an action sheet, a dialog) goes on the page, outside the sheet
			await page.raw.evaluate(() => {
				const layer = document.createElement('div');
				layer.setAttribute('role', 'dialog');
				layer.id = 'above';
				layer.style.cssText = 'position:fixed;left:0;right:0;top:100px;height:200px;overflow:auto;z-index:100;background:white';
				layer.innerHTML = '<div style="height:800px">Lista</div>';
				document.body.append(layer);
			});
			await listen(page);
			const { left, top, width } = await page.rect('#above');
			const finger = await page.finger();
			await finger.down({ x: left + width / 2, y: top + 120 });
			await finger.move({ x: left + width / 2, y: top + 40 });
			await finger.up();
			const moves = ((await heard(page)) as [string, boolean][]).filter(([type]) => type === 'touchmove');
			expect(moves).toEqual([['touchmove', false]]);
		} finally {
			await page.close();
		}
	});

	it('leaves the click of a tap to a read-only field and to a field with its own picker', async () => {
		const page = await open('full');
		try {
			await page.raw.evaluate(() => {
				const body = document.querySelector('.t-sheet .body')!;
				const clicked = ((window as unknown as { __clicked: string[] }).__clicked = []);
				for (const [id, extra] of [['k-readonly', 'readonly'], ['k-date', 'type="date"'], ['k-time', 'type="time"']]) {
					body.insertAdjacentHTML('afterbegin', `<input id="${id}" class="t-input" ${extra} />`);
					document.getElementById(id)!.addEventListener('click', () => clicked.push(id));
				}
			});
			await listen(page);
			for (const id of ['k-readonly', 'k-date', 'k-time']) await tap(page, `#${id}`);
			// The sheet does not cancel their touch, so the browser makes its click; only a real finger (Chromium's) makes one
			expect(await heard(page)).toEqual([['touchend', false], ['touchend', false], ['touchend', false]]);
			if ((process.env.TELAR_ENGINE ?? 'chromium') === 'chromium')
				expect(await page.evaluate(() => (window as unknown as { __clicked: string[] }).__clicked)).toEqual(['k-readonly', 'k-date', 'k-time']);
		} finally {
			await page.close();
		}
	});
});

describe('a sheet on a touch tablet', () => {
	it('leaves the click of a tap to a field that opens its own panel, and keeps its height', async () => {
		const page = await openFixture('SheetKeyboardFixture', { width: 768, height: 1024, touch: true, props: { size: 'half' } });
		try {
			await page.raw.waitForSelector('.t-sheet');
			await settle(page);
			await page.raw.evaluate(() => {
				document.querySelector('.t-sheet .body')!.insertAdjacentHTML('afterbegin', '<input id="k-panel" class="t-input" role="combobox" aria-haspopup="dialog" aria-expanded="false" />');
				document.getElementById('k-panel')!.addEventListener('click', () => ((window as unknown as { __clicked: boolean }).__clicked = true));
			});
			const before = await box(page, '.t-sheet');
			const cancelled = page.raw.evaluate(() => new Promise((done) => window.addEventListener('touchend', (event) => done(event.defaultPrevented))));
			await page.raw.tap('#k-panel');
			expect(await cancelled).toBe(false);
			expect(await page.evaluate(() => (window as unknown as { __clicked?: boolean }).__clicked)).toBe(true);
			await frame(page);
			await settle(page);
			expect(await box(page, '.t-sheet')).toEqual(before);
		} finally {
			await page.close();
		}
	});
});
