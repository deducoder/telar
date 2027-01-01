import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, nativeTouch, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const phone = async (height = 844) => {
	const page = await openFixture('HoldMenuFixture', {
		width: 390,
		height,
		touch: true
	});
	// Where a link would go is written down and the page stays: a link that leaves the app leaves the test too
	await page.evaluate(
		`(() => { window.__went = []; addEventListener('click', (event) => { const a = event.target.closest('a[href]'); if (a) { if (!event.defaultPrevented) window.__went.push(a.getAttribute('href')); event.preventDefault(); } }); })()`
	);
	return page;
};
const went = (page: Page) => page.evaluate<string[]>('window.__went');
// The menu stays in the page, closed, between one hold and the next: the open one is the one that counts
const menu = (page: Page) => page.raw.locator('.t-holdmenu:not(.is-closed) [role="menu"]');
// Its place is read once it arrived: it comes 8 px from the piece
const arrived = (page: Page) => page.raw.waitForFunction(() => document.querySelector('.t-holdmenu')!.getAnimations({ subtree: true }).length === 0);
const middle = async (page: Page, selector: string) => {
	await page.raw.locator(selector).scrollIntoViewIfNeeded();
	const box = await page.rect(selector);
	return {
		x: box.left + Math.min(24, box.width / 2),
		y: box.top + box.height / 2
	};
};
/** One finger kept on a piece until its menu opens, and lifted. */
const hold = async (page: Page, selector: string) => {
	const finger = await page.finger();
	await finger.down(await middle(page, selector));
	await menu(page).waitFor();
	await finger.up();
};
/** One finger kept on a piece, or `drift` px away from where it touched it, for longer than any hold takes, and lifted. */
const holdForNothing = async (page: Page, selector: string, drift = 0) => {
	const at = await middle(page, selector);
	const finger = await page.finger();
	await finger.down(at);
	if (drift) await finger.move({ x: at.x, y: at.y + drift });
	// fixed wait: how long the finger stays, past the long press of the browser, which no timer of the page tells of
	await page.raw.waitForTimeout(700);
	await page.quiet();
	expect(await menu(page).count(), selector).toBe(0);
	await finger.up();
};
/** One finger that touches a piece for 80 ms and lifts, and the time a hold takes after it. The test moves the clock: on a slow machine a short touch would last as long as a hold. */
const touch = async (page: Page, selector: string) => {
	const finger = await page.finger();
	const at = await middle(page, selector);
	await page.raw.clock.install({ time: 0 });
	await page.raw.clock.pauseAt(1000);
	await finger.down(at);
	await page.raw.clock.runFor(80);
	await finger.up();
	await page.raw.clock.runFor(1000);
	await page.raw.clock.resume();
};
const fill = (page: Page, selector: string) => page.evaluate<string>(`getComputedStyle(document.querySelector('${selector}')).backgroundColor`);

describe('a link that leaves the app held with a finger', () => {
	it('opens the menu of Telar next to a row, a card, a button and a text link, with the piece pressed', async () => {
		for (const [piece, pressedOn] of [
			['#row-out', '#row-out'],
			['#card-out', '#card-out'],
			['#button-out', '#button-out'],
			['#text-out', '#text-out']
		]) {
			const page = await phone();
			try {
				const rest = await page.evaluate<string>(`(() => { const e = document.querySelector('${pressedOn}'); const c = getComputedStyle(e); return c.backgroundColor + c.color + c.boxShadow; })()`);
				await hold(page, piece);
				await expect.poll(() => menu(page).count(), piece).toBe(1);
				expect(await menu(page).locator('[role="menuitem"]').allInnerTexts(), piece).toEqual(expect.arrayContaining(['Open', 'Copy link']));
				const now = await page.evaluate<string>(`(() => { const e = document.querySelector('${pressedOn}'); const c = getComputedStyle(e); return c.backgroundColor + c.color + c.boxShadow; })()`);
				expect(now, `${piece} pressed`).not.toBe(rest);
				// Next to the piece: under it or over it, 8 away
				const box = await page.rect(piece);
				await arrived(page);
				const panel = await page.rect('.t-holdmenu');
				expect(Math.min(Math.abs(panel.top - box.bottom - 8), Math.abs(box.top - panel.bottom - 8)), piece).toBeLessThan(1);
				expect(await went(page), `${piece} did not go`).toEqual([]);
			} finally {
				await page.close();
			}
		}
	});

	it('opens at the right edge of the piece, or at the left margin of the screen when it does not fit there', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			await arrived(page);
			const row = await page.rect('#row-out');
			expect((await page.rect('.t-holdmenu')).right).toBeCloseTo(row.right, 0);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => menu(page).count()).toBe(0);
			await hold(page, '#text-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			await arrived(page);
			const panel = await page.rect('.t-holdmenu');
			const text = await page.rect('#text-out');
			expect(text.right - panel.width).toBeLessThan(16);
			expect(panel.left).toBeCloseTo(16, 0);
		} finally {
			await page.close();
		}
	});

	it('goes where it leads on a short touch, and opens nothing', async () => {
		const page = await phone();
		try {
			await touch(page, '#row-out');
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('opens nothing when the finger moves to scroll', async () => {
		const page = await phone();
		try {
			await holdForNothing(page, '#row-out', 24);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('opens nothing on a link of the app, nor on one the product kept with the menu of the browser', async () => {
		const page = await phone();
		try {
			for (const piece of ['#row-app', '#row-app-full', '#kept']) {
				await holdForNothing(page, piece);
				expect(await menu(page).count(), piece).toBe(0);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves the right click of a computer to the browser', async () => {
		const page = await openFixture('HoldMenuFixture', {
			width: 1280,
			height: 800
		});
		try {
			// fixed wait: how long the person keeps the button pressed
			await page.raw.click('#row-out', { button: 'right', delay: 700 });
			await page.quiet();
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('the menu of a held link on a phone that asks for less motion', () => {
	it('only appears and disappears in 120 ms, without moving', async () => {
		const page = await openFixture('HoldMenuFixture', { width: 390, height: 844, touch: true, reducedMotion: true });
		try {
			const read = () => page.evaluate<{ translate: string; duration: string }>(`(() => { const wrap = getComputedStyle(document.querySelector('.t-holdmenu')); return { translate: wrap.translate, duration: wrap.transitionDuration }; })()`);
			expect(await read()).toEqual({ translate: 'none', duration: '0.12s, 0.12s, 0s' });
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			expect(await read()).toEqual({ translate: 'none', duration: '0.12s, 0.12s' });
		} finally {
			await page.close();
		}
	});
});

describe('the options of the menu of a held link', () => {
	/** A phone whose clipboard and share sheet write down what they are given; `copy: 'fails'` makes the clipboard refuse. */
	const withPhone = async (options: { share?: boolean; copy?: 'fails' } = {}) => {
		const page = await phone();
		await page.evaluate(`(() => {
			window.__copied = []; window.__shared = [];
			Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (text) => ${options.copy === 'fails' ? "Promise.reject(new Error('no'))" : '(window.__copied.push(text), Promise.resolve())'} } });
			${options.share === false ? 'delete Navigator.prototype.share; delete navigator.share;' : "Object.defineProperty(navigator, 'share', { configurable: true, value: (data) => (window.__shared.push(data), Promise.resolve()) });"}
		})()`);
		return page;
	};
	const choose = (page: Page, name: string) => page.raw.locator('.t-holdmenu [role="menuitem"]', { hasText: name }).click();

	it('goes where the link leads with Open', async () => {
		const page = await withPhone();
		try {
			await hold(page, '#row-out');
			await choose(page, 'Open');
			// The link itself is followed, with its target and whatever the product listens to on it
			expect(await went(page)).toEqual(['https://example.com/item']);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('goes there with Open also on a phone that sends no click when the finger lifts from the held link', async () => {
		const page = await withPhone();
		try {
			// Safari of an iPhone may end a long touch without a click: the one the menu waited to stop never comes
			await page.evaluate(`window.addEventListener('click', (event) => { if (!window.__lifted) { window.__lifted = true; event.preventDefault(); event.stopImmediatePropagation(); } }, true)`);
			const at = await middle(page, '#row-out');
			const finger = await page.finger();
			await finger.down(at);
			await menu(page).waitFor();
			await page.evaluate(`window.__lifted = false`);
			await finger.up();
			// Only the click of that lift is taken away, where there is one (the finger of WebKit sends none)
			await page.evaluate(`window.__lifted = true`);
			await choose(page, 'Open');
			expect(await went(page)).toEqual(['https://example.com/item']);
		} finally {
			await page.close();
		}
	});

	it('copies the address with Copy link and says so, and copies the number of a phone', async () => {
		const page = await withPhone();
		try {
			await hold(page, '#row-out');
			await choose(page, 'Copy link');
			await expect.poll(() => page.raw.locator('.t-toast').innerText()).toContain('Link copied');
			expect(await page.raw.locator('.t-toast.t-notice--success').count(), 'with a name of today: the old one would warn the product of what Telar does').toBe(1);
			await hold(page, '#phone');
			await choose(page, 'Copy link');
			expect(await page.evaluate<string[]>('window.__copied')).toEqual(['https://example.com/item', '+52 555 000 0000']);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('copies the address also when the phone does not give the clipboard, with the old command and from the layer of the link', async () => {
		const page = await withPhone({ copy: 'fails' });
		try {
			// What the old command takes is what is selected at that moment, in the place where it is
			await page.evaluate(`document.addEventListener('copy', () => { const field = document.activeElement; window.__copied.push(field.value); window.__beside = field.parentElement === document.querySelector('#row-out').parentElement; })`);
			await hold(page, '#row-out');
			await choose(page, 'Copy link');
			await expect.poll(() => page.raw.locator('.t-toast').innerText()).toContain('Link copied');
			expect(await page.evaluate<string[]>('window.__copied')).toEqual(['https://example.com/item']);
			expect(await page.evaluate<boolean>('window.__beside'), 'a dialog keeps the focus inside it').toBe(true);
			expect(await page.raw.locator('textarea').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('says so when the address could not be copied', async () => {
		const page = await withPhone({ copy: 'fails' });
		try {
			await page.evaluate(`document.execCommand = () => false`);
			await hold(page, '#row-out');
			await choose(page, 'Copy link');
			await expect.poll(() => page.raw.locator('.t-toast').innerText()).toContain('Could not copy');
			expect(await page.raw.locator('.t-toast.t-notice--danger').count(), 'with a name of today: the old one would warn the product of what Telar does').toBe(1);
		} finally {
			await page.close();
		}
	});

	it('opens the share sheet of the phone with Share', async () => {
		const page = await withPhone();
		try {
			await hold(page, '#text-out');
			await choose(page, 'Share');
			expect(await page.evaluate<unknown[]>('window.__shared')).toEqual([{ url: 'https://example.com/terms' }]);
		} finally {
			await page.close();
		}
	});

	it('does not show Share on a phone without a share sheet', async () => {
		const page = await withPhone({ share: false });
		try {
			await hold(page, '#row-out');
			expect(await menu(page).locator('[role="menuitem"]').allInnerTexts()).toEqual(['Open', 'Copy link']);
		} finally {
			await page.close();
		}
	});
});

describe('the menu of a held link, open', () => {
	// The tap of WebKit here sends no click, the one an iPhone sends and the menu closes on so it never reaches what is under it
	it.skipIf(!nativeTouch())('closes on a touch outside and does nothing else: the link or the button under it are not touched', async () => {
		// Tall enough that the menu and what is touched outside it are on the screen together
		const page = await phone(1200);
		try {
			for (const under of ['#row-app', '#other']) {
				await hold(page, '#row-out');
				await expect.poll(() => menu(page).count(), under).toBe(1);
				const at = await middle(page, under);
				await page.raw.touchscreen.tap(at.x, at.y);
				await expect.poll(() => menu(page).count(), under).toBe(0);
				expect(await page.evaluate<string>(`document.querySelector('#row-out').className`), under).not.toContain('is-active');
			}
			expect(await went(page)).toEqual([]);
			expect(await page.raw.locator('#other').innerText()).toBe('Other 0');
		} finally {
			await page.close();
		}
	});

	it('moves between its options with the arrows, Home and End of a keyboard, as the menu of a button', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			const focused = () => page.evaluate<string>('document.activeElement.textContent');
			await expect.poll(focused).toBe('Open');
			await page.raw.keyboard.press('ArrowDown');
			expect(await focused()).toBe('Copy link');
			await page.raw.keyboard.press('End');
			const last = await focused();
			expect(['Copy link', 'Share']).toContain(last);
			await page.raw.keyboard.press('ArrowDown');
			expect(await focused()).toBe('Open');
			await page.raw.keyboard.press('ArrowUp');
			expect(await focused()).toBe(last);
			await page.raw.keyboard.press('Home');
			expect(await focused()).toBe('Open');
		} finally {
			await page.close();
		}
	});

	it('arrives whole 8 px from the piece and goes back the same way, faster, when it closes', async () => {
		const page = await phone();
		try {
			const look = () => page.evaluate<{ translate: string; duration: string; clip: string; visibility: string }>(`(() => {
				const wrap = getComputedStyle(document.querySelector('.t-holdmenu'));
				return { translate: wrap.translate, duration: wrap.transitionDuration, clip: getComputedStyle(document.querySelector('.t-holdmenu .t-menu')).clipPath, visibility: wrap.visibility };
			})()`);
			const closed = await look();
			expect(closed.visibility).toBe('hidden');
			expect(closed.translate).toBe('0px -8px');
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			const opening = await look();
			expect(opening.duration).toBe('0.2s, 0.2s');
			expect(opening.clip).toBe('none');
			await arrived(page);
			expect(['none', '0px']).toContain((await look()).translate);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => menu(page).count()).toBe(0);
			const leaving = await look();
			expect(leaving.duration).toBe('0.15s, 0.15s, 0s');
			await arrived(page);
			const gone = await look();
			expect(gone.translate).toBe('0px -8px');
			expect(gone.visibility).toBe('hidden');
			expect(await page.evaluate<boolean>(`document.querySelector('.t-holdmenu').inert`)).toBe(true);
		} finally {
			await page.close();
		}
	});
});

describe('the menu of a held link, while it is open', () => {
	it('shows an icon before each option, as the menu of Telar', async () => {
		const page = await phone();
		try {
			await page.evaluate(`Object.defineProperty(navigator, 'share', { configurable: true, value: () => Promise.resolve() })`);
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			const items = await menu(page).locator('[role="menuitem"]').evaluateAll((all) => all.map((item) => item.firstElementChild?.matches('svg.t-ico[aria-hidden="true"]') ?? false));
			expect(items).toEqual([true, true, true]);
		} finally {
			await page.close();
		}
	});

	it('starts no selection of text while it is open, also when the phone cancelled the finger', async () => {
		const page = await phone();
		try {
			const at = await middle(page, '#text-out');
			const finger = await page.finger();
			await finger.down(at);
			await expect.poll(() => menu(page).count()).toBe(1);
			await page.evaluate(`document.querySelector('#text-out').dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch', bubbles: true }))`);
			const started = await page.evaluate<boolean>(`document.querySelector('#text-out').dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true }))`);
			await finger.up();
			expect(started).toBe(false);
		} finally {
			await page.close();
		}
	});

	it('closes when the page scrolls, so it never floats away from its piece', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			await page.evaluate(`window.scrollBy(0, 120)`);
			await expect.poll(() => menu(page).count()).toBe(0);
			expect(await page.evaluate<string>(`document.querySelector('#row-out').className`)).not.toContain('is-active');
		} finally {
			await page.close();
		}
	});

	it('starts no selection of the text of the link while the finger is still on it after the menu opened', async () => {
		const page = await phone();
		try {
			const at = await middle(page, '#text-out');
			const finger = await page.finger();
			await finger.down(at);
			await expect.poll(() => menu(page).count()).toBe(1);
			// The phone starts its selection a moment after: with the finger still down, it is stopped
			const started = await page.evaluate<boolean>(`document.querySelector('#text-out').dispatchEvent(new Event('selectstart', { bubbles: true, cancelable: true }))`);
			await finger.up();
			expect(started).toBe(false);
		} finally {
			await page.close();
		}
	});
});

describe('the gestures of the phone over an open menu of a held link', () => {
	it('keeps the page behind still when the finger drags over the menu', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			expect(await page.style('.t-holdmenu', ['touch-action'])).toEqual({ 'touch-action': 'none' });
			// Only a real finger scrolls a page
			if (!nativeTouch()) return;
			const before = await page.evaluate<number>('scrollY');
			await arrived(page);
			const box = await page.rect('.t-holdmenu');
			await page.swipe({ x: box.left + 40, y: box.bottom - 12 }, { x: box.left + 40, y: box.top + 4 }, 8);
			await page.quiet();
			expect(await page.evaluate<number>('scrollY')).toBe(before);
			expect(await menu(page).count()).toBe(1);
		} finally {
			await page.close();
		}
	});

	it('gives the phone nothing to select or to open its menu on, under the finger that still holds the link or around the menu', async () => {
		const page = await phone();
		try {
			const at = await middle(page, '#text-out');
			const finger = await page.finger();
			await finger.down(at);
			await expect.poll(() => menu(page).count()).toBe(1);
			const looks = await page.evaluate<string[][]>(`['#text-out', '.t-holdmenu-catch'].map((one) => { const c = getComputedStyle(document.querySelector(one)); return [one, c.webkitUserSelect || c.userSelect, c.webkitTouchCallout]; })`);
			await finger.up();
			for (const [one, select] of looks) expect(select, one).toBe('none');
			// Once the finger lifts, the text of the link is selected as always
			await expect.poll(() => page.evaluate<string>(`(() => { const c = getComputedStyle(document.querySelector('#text-out')); return c.webkitUserSelect || c.userSelect; })()`)).not.toBe('none');
		} finally {
			await page.close();
		}
	});
});

describe('the menu of a held link among the rest of the page', () => {
	it('lets the next short touch on the link go there when the phone sent no click at the lift of the hold and the menu closed another way', async () => {
		const page = await phone();
		try {
			// Safari of an iPhone may end a long touch without a click: only the click of that lift is taken away
			await page.evaluate(`window.__lifted = true; window.addEventListener('click', (event) => { if (!window.__lifted) { window.__lifted = true; event.preventDefault(); event.stopImmediatePropagation(); } }, true)`);
			const at = await middle(page, '#row-out');
			const finger = await page.finger();
			await finger.down(at);
			await menu(page).waitFor();
			await page.evaluate(`window.__lifted = false`);
			await finger.up();
			await page.evaluate(`window.__lifted = true`);
			await expect.poll(() => menu(page).count()).toBe(1);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => menu(page).count()).toBe(0);
			await touch(page, '#row-out');
			// The finger of WebKit here sends no click: the one an iPhone sends after a short touch comes after it
			if (!nativeTouch()) await page.evaluate(`document.querySelector('#row-out').click()`);
			expect(await went(page)).toEqual(['https://example.com/item']);
		} finally {
			await page.close();
		}
	});

	it('opens over a dialog or a sheet that is open, also one opened from another', async () => {
		const page = await phone();
		try {
			// A layer as Layer draws it: fixed over the whole screen, at the end of the page, at the tier of a dialog opened from a sheet
			await page.evaluate(`(() => { const layer = document.createElement('div'); layer.setAttribute('aria-modal', 'true'); layer.style.cssText = 'position:fixed;inset:0;z-index:5;padding:16px;background:white'; layer.append(document.querySelector('#row-out')); document.body.append(layer); })()`);
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			await arrived(page);
			const box = await page.rect('.t-holdmenu');
			const top = await page.evaluate<boolean>(`!!document.elementFromPoint(${box.left + box.width / 2}, ${box.top + box.height / 2})?.closest('.t-holdmenu')`);
			expect(top).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('closes alone with Escape: a sheet or a dialog under it does not hear it', async () => {
		const page = await phone();
		try {
			await page.evaluate(`window.__heard = 0; document.addEventListener('keydown', (event) => { if (event.key === 'Escape') window.__heard++; })`);
			await hold(page, '#row-out');
			await expect.poll(() => menu(page).count()).toBe(1);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => menu(page).count()).toBe(0);
			expect(await page.evaluate<number>('window.__heard')).toBe(0);
		} finally {
			await page.close();
		}
	});
});
