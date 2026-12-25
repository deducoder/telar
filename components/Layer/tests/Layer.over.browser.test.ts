import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const VEIL = { x: 5, y: 5 };
const said = (page: FixturePage, id: string) => page.raw.locator(`#${id}`).textContent();
const layers = (page: FixturePage) => page.raw.locator('[aria-modal="true"]:not([inert])').count();

/** Whether what opens over the layer is open: a tooltip, or the panel of a menu or of a field. */
const isOpen = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const tip = document.querySelector<HTMLElement>('.t-tip');
		return tip ? tip.style.visibility === 'visible' : !!document.querySelector('.t-menu-wrap:not(.is-closed)');
	});
const until = async (page: FixturePage, open: boolean) => {
	await expect.poll(() => isOpen(page)).toBe(open);
	await page.settled();
};

const start = async (props: Record<string, string>, touch = false) => {
	const page = await openFixture('OverLayerFixture', { width: props.box === 'view' ? 1440 : 390, height: 760, touch, props });
	await page.raw.waitForSelector('#opener');
	return page;
};
const openIt = async (page: FixturePage, touch = false) => {
	await (touch ? page.raw.tap('#opener') : page.raw.click('#opener'));
	await until(page, true);
};

describe('a press on the veil with something open over the layer', () => {
	it.each([
		{ box: 'dialog', piece: 'menu' },
		{ box: 'sheet', piece: 'menu' },
		{ box: 'view', piece: 'menu' },
		{ box: 'dialog', piece: 'date' },
		{ box: 'dialog', piece: 'time' },
		{ box: 'dialog', piece: 'city' }
	])('closes only the $piece in a $box, and the next one closes the layer', async (props) => {
		const page = await start(props);
		try {
			await openIt(page);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await until(page, false);
			expect([await said(page, 'open'), await said(page, 'asked')]).toEqual(['true', '0']);
			// The focus goes back to what opened it, not to the page
			expect(await page.raw.evaluate(() => !!document.activeElement!.closest('button,input')?.matches(':has(#opener),#opener'))).toBe(true);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await expect.poll(() => said(page, 'open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('does the same with a finger', async () => {
		const page = await start({ box: 'sheet' }, true);
		try {
			await openIt(page, true);
			await page.raw.touchscreen.tap(VEIL.x, VEIL.y);
			await until(page, false);
			expect(await said(page, 'open')).toBe('true');
			await page.raw.touchscreen.tap(VEIL.x, VEIL.y);
			await expect.poll(() => said(page, 'open')).toBe('false');
		} finally {
			await page.close();
		}
	});

	it('asks nothing about what is not saved until the layer itself is closed', async () => {
		const page = await start({ box: 'sheet', dirty: '1' });
		try {
			await openIt(page);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await until(page, false);
			expect(await layers(page)).toBe(1);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await expect.poll(() => layers(page)).toBe(2);
		} finally {
			await page.close();
		}
	});

	it('goes one by one with a layer over another', async () => {
		const page = await start({ box: 'two' });
		const now = async () => [await isOpen(page), await said(page, 'open'), await said(page, 'under')];
		try {
			await openIt(page);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await until(page, false);
			expect(await now()).toEqual([false, 'true', 'true']);
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await expect.poll(now).toEqual([false, 'false', 'true']);
			await expect.poll(() => layers(page)).toBe(1);
			await page.settled();
			await page.raw.mouse.click(VEIL.x, VEIL.y);
			await expect.poll(() => said(page, 'under')).toBe('false');
		} finally {
			await page.close();
		}
	});

	// Only Chromium turns a finger that moves into a drag, with no click at its end
	it.runIf(nativeTouch())('keeps nothing from a drag that starts on the veil: the next tap closes the layer', async () => {
		const page = await start({ box: 'sheet' }, true);
		try {
			await openIt(page, true);
			await page.swipe({ x: 100, y: 20 }, { x: 100, y: 220 });
			await until(page, false);
			expect(await said(page, 'open')).toBe('true');
			await page.raw.touchscreen.tap(VEIL.x, VEIL.y);
			await expect.poll(() => said(page, 'open')).toBe('false');
		} finally {
			await page.close();
		}
	});
});

describe('Escape with something open over the layer', () => {
	const byKeyboard = async (page: FixturePage) => {
		await page.raw.focus('#first');
		await page.raw.keyboard.press('Tab');
	};
	it.each([
		{ box: 'dialog', by: 'the pointer', show: (page: FixturePage) => page.raw.hover('#opener') },
		{ box: 'sheet', by: 'the pointer', show: (page: FixturePage) => page.raw.hover('#opener') },
		{ box: 'view', by: 'the pointer', show: (page: FixturePage) => page.raw.hover('#opener') },
		{ box: 'two', by: 'the pointer', show: (page: FixturePage) => page.raw.hover('#opener') },
		{ box: 'dialog', by: 'the focus', show: byKeyboard },
		{ box: 'sheet', by: 'the focus', show: byKeyboard }
	])('closes only the tooltip shown by $by in a $box, and the next one closes the layer', async ({ box, show }) => {
		const page = await start({ box, piece: 'tooltip' });
		try {
			await show(page);
			await until(page, true);
			await page.raw.keyboard.press('Escape');
			await until(page, false);
			expect([await said(page, 'open'), await said(page, 'asked')]).toEqual(['true', '0']);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => said(page, 'open')).toBe('false');
			expect(await said(page, 'under')).toBe('true');
		} finally {
			await page.close();
		}
	});

	// Safari gives a button that is pressed no focus, so the one of a panel goes to the layer that holds it
	it.each(['menu', 'date', 'time', 'city'])('closes only the %s when the focus is on the layer', async (piece) => {
		const page = await start({ box: 'dialog', piece });
		try {
			await openIt(page);
			await page.raw.evaluate(() => {
				// Without the `focusout` that closes a list which is left
				const layer = document.querySelector<HTMLElement>('[aria-modal="true"]')!;
				layer.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
			});
			await until(page, false);
			expect(await said(page, 'open')).toBe('true');
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => said(page, 'open')).toBe('false');
		} finally {
			await page.close();
		}
	});
});

describe('with nothing open over the layer', () => {
	it.each([
		{ box: 'dialog', piece: 'menu' },
		{ box: 'sheet', piece: 'menu' },
		{ box: 'dialog', piece: 'tooltip' }
	])('one press on the veil or one Escape closes a $box with a $piece', async (props) => {
		for (const close of [(page: FixturePage) => page.raw.mouse.click(VEIL.x, VEIL.y), (page: FixturePage) => page.raw.keyboard.press('Escape')]) {
			const page = await start(props);
			try {
				await close(page);
				await expect.poll(() => said(page, 'open')).toBe('false');
			} finally {
				await page.close();
			}
		}
	});
});
