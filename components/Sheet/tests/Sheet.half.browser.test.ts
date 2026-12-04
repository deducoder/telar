import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 360, height: 760, touch: true } as const;
type Page = Awaited<ReturnType<typeof openFixture>>;
const MEDIUM = 760 / 3; // a sheet at medium height shows its top at one third of the screen
const EXTENDED = 24;
const top = async (page: Page) => (await page.rect('.t-sheet')).top;
const full = async (page: Page) => (await page.attribute('.t-sheet', 'class'))?.includes('t-sheet--full') ?? false;
const settleAt = (page: Page, at: number) =>
	page.raw.waitForFunction((to) => Math.abs(document.querySelector('.t-sheet')!.getBoundingClientRect().top - to) < 1 && document.querySelector('.t-sheet')!.getAnimations().length === 0, at);
// No animation of the sheet running, wherever it ended.
const settle = (page: Page) => page.raw.waitForFunction(() => document.querySelector('.t-sheet')?.getAnimations().length === 0);
const closed = (page: Page) => page.evaluate(() => (window as unknown as { __closed: boolean }).__closed);

/** A finger slides the content of the sheet up from near the bottom of what is seen. */
async function slideContentUp(page: Page) {
	const body = await page.rect('.t-sheet .body');
	const x = body.left + body.width / 2;
	const from = Math.min(body.bottom, 760) - 40;
	await page.swipe({ x, y: from }, { x, y: from - 260 });
}

describe('the content of a half-height sheet', () => {
	it('slides up without the sheet changing its height', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			const before = await page.rect('.t-sheet');
			await slideContentUp(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
			expect(await page.rect('.t-sheet')).toEqual(before);
			expect(await closed(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it.skipIf(!nativeTouch())('scrolls to its end with the finger while the sheet stays at half height', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			for (let slide = 0; slide < 8; slide++) await slideContentUp(page);
			const { scrollTop, end } = await page.evaluate(() => {
				const body = document.querySelector('.t-sheet .body')!;
				return { scrollTop: body.scrollTop, end: body.scrollHeight - body.clientHeight };
			});
			expect(end).toBeGreaterThan(0);
			expect(scrollTop).toBeCloseTo(end, 0);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('slides up without the sheet changing its height when it fits whole', async () => {
		const page = await openFixture('SheetFixture', { ...phone, props: { lines: 3 } });
		try {
			await settleAt(page, MEDIUM);
			const before = await page.rect('.t-sheet');
			await slideContentUp(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
			expect(await page.rect('.t-sheet')).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('is dragged up with a mouse without the sheet changing its height', async () => {
		const page = await openFixture('SheetFixture', { width: 360, height: 760 });
		try {
			await settleAt(page, MEDIUM);
			const body = await page.rect('.t-sheet .body');
			const x = body.left + body.width / 2;
			await page.raw.mouse.move(x, body.top + 60);
			await page.raw.mouse.down();
			await page.raw.mouse.move(x, body.top - 100, { steps: 8 });
			await page.raw.mouse.up();
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect(await full(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('still expands when its handle is pulled up', async () => {
		const page = await openFixture('SheetFixture', phone);
		try {
			await settleAt(page, MEDIUM);
			const grab = await page.rect('.t-sheet .grab');
			const x = grab.left + grab.width / 2;
			const y = grab.top + grab.height / 2;
			await page.swipe({ x, y }, { x, y: y - 160 });
			await settleAt(page, EXTENDED);
			expect(await full(page)).toBe(true);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
		} finally {
			await page.close();
		}
	});
});

describe('a half-height sheet and the fields in it', () => {
	const keyboard = (size: 'half' | 'full') => openFixture('SheetKeyboardFixture', { ...phone, props: { size } });
	// A finger taps the field, as a person does: a focus given by code brings no keyboard and moves nothing.
	async function tap(page: Page, field: string) {
		// The body scrolls the field into what is seen first, as the person would
		await page.raw.evaluate((one) => {
			const node = document.querySelector<HTMLElement>(one)!;
			const body = node.closest<HTMLElement>('.body')!;
			const { top, bottom } = node.getBoundingClientRect();
			if (bottom > innerHeight - 16 || top < body.getBoundingClientRect().top) body.scrollTop += bottom - (innerHeight - 16);
		}, field);
		const one = await page.rect(field);
		const at = { x: one.left + one.width / 2, y: one.top + one.height / 2 };
		const finger = await page.finger();
		await finger.down(at);
		await finger.up();
	}
	const focus = (page: Page, field: string) => page.raw.evaluate((one) => document.querySelector<HTMLElement>(one)!.focus({ preventScroll: true }), field);
	// The sheet looks where the focus went in the next frame: leaving waits for it.
	const leave = (page: Page) =>
		page.evaluate(() => {
			(document.activeElement as HTMLElement | null)?.blur();
			return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
		});

	it('expands when a field that brings the keyboard takes the focus, and gives back its height when it is left', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settle(page);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-text');
			await leave(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('is held from its top from the tap: a view that shrinks while the keyboard comes moves nothing', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settleAt(page, EXTENDED);
			// Safari scrolls and shrinks the view in steps while the keyboard comes, less than a keyboard at first
			for (const step of [40, 90, 120]) {
				await page.cutViewport({ height: 760 - step });
				await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
				const box = await page.rect('.t-sheet');
				expect(box.top, `view shortened by ${step}`).toBeCloseTo(EXTENDED, 0);
				expect(box.bottom, `view shortened by ${step}`).toBeCloseTo(760, 0);
			}
			await settle(page);
			const box = await page.rect('.t-sheet');
			expect(box.top).toBeCloseTo(EXTENDED, 0);
			expect(box.height).toBeCloseTo(760 - EXTENDED, 0);
		} finally {
			await page.close();
		}
	});

	it('expands and holds still when the field a section focused is tapped, with no keyboard yet', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			// Opened with the keyboard: a tap leaves the field of the section without the focus
			await page.raw.focus('#open-section');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'k-inside');
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			const prevented = await page.raw.evaluate(() => {
				const box = { value: false };
				window.addEventListener('touchend', (event) => (box.value = event.defaultPrevented));
				(window as unknown as { __prevented: typeof box }).__prevented = box;
				return true;
			});
			expect(prevented).toBe(true);
			await tap(page, '#k-inside');
			await settle(page);
			expect(await page.evaluate(() => (window as unknown as { __prevented: { value: boolean } }).__prevented.value)).toBe(true);
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-inside');
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
			// The field never left for the product: what it checks on leaving does not run
			expect(await page.evaluate(() => (window as unknown as { __left?: number }).__left ?? 0)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('stays expanded while the focus goes from one field to another', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settleAt(page, EXTENDED);
			await tap(page, '#k-area');
			await settle(page);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
		} finally {
			await page.close();
		}
	});

	it('does not change its height when a field takes the focus by code, as when a section opens', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await focus(page, '#k-text');
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('does not change its height when a control that brings no keyboard takes the focus', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-check');
			await focus(page, '#k-check');
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('stays expanded after a field is left when it was expanded before', async () => {
		const page = await keyboard('full');
		try {
			await settleAt(page, EXTENDED);
			await tap(page, '#k-text');
			await leave(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
		} finally {
			await page.close();
		}
	});

	it('keeps the height its head was dragged to while typing once the field is left', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settleAt(page, EXTENDED);
			// Down from extended: back to half height
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top + 120 });
			await settleAt(page, MEDIUM);
			// Up again from half height: expanded, by the hand this time
			const again = await page.rect('.t-sheet .t-sheet-head h4');
			await page.swipe({ x, y: again.top + 4 }, { x, y: again.top - 160 });
			await settleAt(page, EXTENDED);
			await leave(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(EXTENDED, 0);
		} finally {
			await page.close();
		}
	});

	// What the page heard of the last touch: whether the sheet took it from the browser.
	const watchTouch = (page: Page) =>
		page.evaluate(() => {
			const box = ((window as unknown as { __touch: { prevented?: boolean } }).__touch = {});
			window.addEventListener('touchend', (event) => (box.prevented = event.defaultPrevented));
		});
	const touchTaken = (page: Page) => page.evaluate(() => (window as unknown as { __touch: { prevented?: boolean } }).__touch.prevented);

	it('leaves to the browser a second tap in the field a tap focused, also with no keyboard measured', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settleAt(page, EXTENDED);
			await watchTouch(page);
			await tap(page, '#k-text');
			expect(await touchTaken(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('does not grow for a keyboard that a field outside it brought', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			// A layer over the sheet with a field of its own, as a palette or a dialog
			await page.evaluate(() => {
				const layer = document.createElement('div');
				layer.setAttribute('role', 'dialog');
				layer.innerHTML = '<input id="k-layer" class="t-input" aria-label="Buscar" />';
				document.body.append(layer);
				document.querySelector<HTMLElement>('#k-layer')!.focus({ preventScroll: true });
				// Whether the sheet ever grows, even for a moment
				const sheet = document.querySelector('.t-sheet')!;
				const seen = ((window as unknown as { __grew: boolean }).__grew = false);
				void seen;
				new MutationObserver(() => {
					if (sheet.classList.contains('t-sheet--full')) (window as unknown as { __grew: boolean }).__grew = true;
				}).observe(sheet, { attributes: true, attributeFilter: ['class'] });
			});
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-layer');
			await page.cutViewport({ height: 760 - 320 });
			// The sheet hears the keyboard on the resize of the view, a moment later
			await page.raw.waitForTimeout(300);
			await settle(page);
			expect(await page.evaluate(() => (window as unknown as { __grew: boolean }).__grew)).toBe(false);
			expect(await full(page)).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('gives back its height when the hand let it go where it was while typing', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await tap(page, '#k-text');
			await settleAt(page, EXTENDED);
			// A short pull of the head that springs back: the height did not change
			const head = await page.rect('.t-sheet .t-sheet-head h4');
			const x = head.left + head.width / 2;
			await page.swipe({ x, y: head.top + 4 }, { x, y: head.top + 30 });
			await settleAt(page, EXTENDED);
			await leave(page);
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
		} finally {
			await page.close();
		}
	});

	it('follows the bottom of what is seen when a section focuses its field by code, with no keyboard', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			// Opened with the keyboard: a tap leaves the field of the section without the focus
			await page.raw.focus('#open-section');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'k-inside');
			await settle(page);
			// The bar of the browser comes back: the bottom of what is seen rises 40, less than a keyboard
			await page.cutViewport({ height: 760 - 40 });
			await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
			await settle(page);
			expect((await page.rect('.t-sheet')).bottom).toBeCloseTo(720, 0);
		} finally {
			await page.close();
		}
	});

	it('leaves the field of a section unfocused when a tap opens it, so it does not look as being edited', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await page.raw.locator('#open-section').tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Detalles');
			await settle(page);
			await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
			expect(await page.evaluate(() => document.activeElement?.id)).not.toBe('k-inside');
			expect(await page.raw.evaluate(() => document.activeElement?.closest('.t-sheet') !== null)).toBe(true);
			await tap(page, '#k-inside');
			expect(await page.evaluate(() => document.activeElement?.id)).toBe('k-inside');
		} finally {
			await page.close();
		}
	});

	it('gives the focus to the field of a section opened with the keyboard', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await page.raw.focus('#open-section');
			await page.raw.keyboard.press('Enter');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'k-inside');
		} finally {
			await page.close();
		}
	});

	it('lets go of the room of the keyboard as the field is left, so no space stays and the field does not jump after', async () => {
		const page = await keyboard('half');
		try {
			await settleAt(page, MEDIUM);
			await page.raw.locator('#open-section').tap();
			await page.raw.waitForFunction(() => document.querySelector('.t-sheet-head h4')?.textContent === 'Detalles');
			await settle(page);
			await tap(page, '#k-inside');
			await page.cutViewport({ height: 760 - 300 });
			await settleAt(page, EXTENDED);
			// The keyboard closes: the field is left first, and Safari says the view grew only once the keyboard is gone
			await leave(page);
			await settle(page);
			const pad = () => page.raw.evaluate(() => getComputedStyle(document.querySelector('.t-sheet')!).getPropertyValue('--sheet-pad'));
			expect(await pad()).not.toContain('300px');
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			const before = (await page.rect('#k-inside')).top;
			await page.cutViewport();
			await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
			await settle(page);
			expect(await top(page)).toBeCloseTo(MEDIUM, 0);
			expect((await page.rect('#k-inside')).top).toBeCloseTo(before, 0);
		} finally {
			await page.close();
		}
	});
});
