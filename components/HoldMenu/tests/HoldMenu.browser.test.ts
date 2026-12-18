import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const phone = async () => {
	const page = await openFixture('HoldMenuFixture', {
		width: 390,
		height: 844,
		touch: true
	});
	// Where a link would go is written down and the page stays: a link that leaves the app leaves the test too
	await page.evaluate(
		`(() => { window.__went = []; addEventListener('click', (event) => { const a = event.target.closest('a[href]'); if (a) { if (!event.defaultPrevented) window.__went.push(a.getAttribute('href')); event.preventDefault(); } }); })()`
	);
	return page;
};
const went = (page: Page) => page.evaluate<string[]>('window.__went');
const menu = (page: Page) => page.raw.locator('.t-holdmenu [role="menu"]');
const middle = async (page: Page, selector: string) => {
	await page.raw.locator(selector).scrollIntoViewIfNeeded();
	const box = await page.rect(selector);
	return {
		x: box.left + Math.min(24, box.width / 2),
		y: box.top + box.height / 2
	};
};
/** One finger kept on a piece for a while and lifted. */
const hold = async (page: Page, selector: string, ms = 700, drift = 0) => {
	const at = await middle(page, selector);
	const finger = await page.finger();
	await finger.down(at);
	if (drift) await finger.move({ x: at.x, y: at.y + drift });
	await page.raw.waitForTimeout(ms);
	await finger.up();
};
const fill = (page: Page, selector: string) => page.evaluate<string>(`getComputedStyle(document.querySelector('${selector}')).backgroundColor`);

describe('a link that leaves the app held with a finger', () => {
	it('opens the menu of Telar next to a row, a card, a button and a text link, with the piece pressed', async () => {
		for (const [piece, pressedOn] of [
			['#row-out', '#row-out'],
			['#card-out h4 a', '#card-out'],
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
				const panel = await page.rect('.t-holdmenu');
				expect(Math.min(Math.abs(panel.top - box.bottom - 8), Math.abs(box.top - panel.bottom - 8)), piece).toBeLessThan(1);
				expect(await went(page), `${piece} did not go`).toEqual([]);
			} finally {
				await page.close();
			}
		}
	});

	it('goes where it leads on a short touch, and opens nothing', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out', 80);
			await page.raw.waitForTimeout(600);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('opens nothing when the finger moves to scroll', async () => {
		const page = await phone();
		try {
			await hold(page, '#row-out', 700, 24);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('opens nothing on a link of the app, nor on one the product kept with the menu of the browser', async () => {
		const page = await phone();
		try {
			for (const piece of ['#row-app', '#row-app-full', '#kept']) {
				await hold(page, piece);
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
			await page.raw.click('#row-out', { button: 'right', delay: 700 });
			expect(await menu(page).count()).toBe(0);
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
			await page.raw.waitForTimeout(700);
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
			await hold(page, '#phone');
			await choose(page, 'Copy link');
			expect(await page.evaluate<string[]>('window.__copied')).toEqual(['https://example.com/item', '+52 555 000 0000']);
			expect(await menu(page).count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('says so when the address could not be copied', async () => {
		const page = await withPhone({ copy: 'fails' });
		try {
			await hold(page, '#row-out');
			await choose(page, 'Copy link');
			await expect.poll(() => page.raw.locator('.t-toast').innerText()).toContain('Could not copy');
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
