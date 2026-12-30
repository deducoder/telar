import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, currentEngine, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

// How the button looks next to the link is checked once, in styles/notice.browser.test.ts.
describe('Notice with an action that acts in the page', () => {
	for (const theme of behaviorThemes) {
		it(`is a button next to the link, does its action from the keyboard and, while it waits, keeps the focus and does nothing (${theme})`, async () => {
			const page = await openFixture('NoticeFixture', { theme });
			try {
				const done = () => page.raw.evaluate(() => (window as unknown as { __done: number }).__done);
				expect(await page.raw.evaluate(() => [document.querySelector('#link .t-notice')!.tagName, document.querySelector('#button .t-notice')!.tagName])).toEqual(['A', 'BUTTON']);
				await page.raw.focus('#button .t-notice');
				await page.raw.keyboard.press('Enter');
				expect(await done()).toBe(1);
				await page.raw.waitForSelector('#button [aria-busy="true"]');
				const now = await page.raw.evaluate(() => ({ busy: document.activeElement?.getAttribute('aria-busy'), disabled: document.activeElement?.getAttribute('aria-disabled'), inside: !!document.activeElement?.closest('#button') }));
				expect(now, 'the focus stays on the notice that waits').toEqual({ busy: 'true', disabled: 'true', inside: true });
				await page.raw.click('#button .t-notice', { force: true });
				await page.raw.keyboard.press('Enter');
				expect(await done()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}
});

describe('Notice whose link opens apart', () => {
	it('tells the product that it was used and goes to its page', async () => {
		const page = await openFixture('NoticeLinkFixture');
		try {
			await page.raw.click('#used .t-notice');
			expect(await page.raw.evaluate(() => [(window as unknown as { __used: number }).__used, location.hash])).toEqual([1, '#cambio']);
		} finally {
			await page.close();
		}
	});

	it('opens its page in another tab, which gets no hold of this one nor its address, and leaves this one as it was', async () => {
		const page = await openFixture('NoticeLinkFixture');
		try {
			const before = page.raw.url();
			const [other] = await Promise.all([page.raw.context().waitForEvent('page', { timeout: 3000 }), page.raw.click('#apart .t-notice')]);
			await other.waitForLoadState();
			expect(other.url()).toContain('apart');
			expect(await other.evaluate(() => ({ opener: window.opener, referrer: document.referrer }))).toEqual({ opener: null, referrer: '' });
			expect(page.raw.url()).toBe(before);
			await other.close();
		} finally {
			await page.close();
		}
	});
});

describe('a Notice that waits', () => {
	const CASES = ['short', 'long-text', 'long-wait', 'same', 'untitled', 'own'];
	const open = (options: Parameters<typeof openFixture>[1] = {}) => openFixture('NoticeWaitFixture', { width: 390, height: 900, theme: behaviorThemes[0], ...options });

	interface Look {
		at: number;
		/** The box of the notice and the place of its title. */
		box: string;
		/** How much of each part is seen. */
		text: number;
		wait: number;
		symbol: number;
		running: number;
		arrow: number;
	}

	/** Starts or ends the wait of every notice and looks at them in each frame, until each one shows only what it has to. */
	const frames = (page: FixturePage, on: boolean) =>
		page.raw.evaluate(
			({ on, cases }) =>
				new Promise<Record<string, Look[]>>((resolve, reject) => {
					const seen: Record<string, Look[]> = Object.fromEntries(cases.map((id) => [id, []]));
					const opacity = (one: Element | null) => (one && getComputedStyle(one).visibility !== 'hidden' ? Number(getComputedStyle(one).opacity) : 0);
					const from = performance.now();
					const look = () => {
						const at = performance.now() - from;
						let rest = true;
						for (const id of cases) {
							const notice = document.querySelector(`#${id} .t-notice`)!;
							const { left, top, width, height } = notice.getBoundingClientRect();
							const title = notice.querySelector('b')?.getBoundingClientRect();
							const word = notice.querySelector('[data-word]');
							const [symbol, running] = notice.querySelectorAll('.t-swap > .t-ico');
							const one = { at, box: [left, top, width, height, title?.left, title?.top].join(' '), text: word ? opacity(word.previousElementSibling) : 1, wait: opacity(word), symbol: opacity(symbol), running: opacity(running), arrow: opacity(notice.querySelector('.chev')) };
							seen[id].push(one);
							if (on ? one.running !== 1 || (word && one.wait !== 1) : one.text !== 1 || one.symbol !== 1 || one.arrow !== 1) rest = false;
						}
						if (rest) resolve(seen);
						else if (at > 5000) reject(new Error(`not at rest: ${JSON.stringify(cases.map((id) => [id, seen[id].at(-1)]))}`));
						else requestAnimationFrame(look);
					};
					look();
					(window as unknown as { wait: (on: boolean) => void }).wait(on);
				}),
			{ on, cases: CASES }
		);

	it('neither changes its size nor moves its title, in any frame, when the wait starts and when it ends, with a text of two lines and one of one', async () => {
		const page = await open();
		try {
			const [starts, ends] = [await frames(page, true), await frames(page, false)];
			for (const id of CASES) {
				expect(starts[id].length).toBeGreaterThan(5);
				expect([...new Set([...starts[id], ...ends[id]].map((one) => one.box))], id).toHaveLength(1);
			}
			const height = async (id: string) => (await page.rect(`#${id} .t-notice`)).height;
			// A line of 22 more for the longer of its two texts, whichever it is
			expect(await height('long-wait')).toBeGreaterThanOrEqual((await height('short')) + 22);
			expect(await height('long-text')).toBe(await height('long-wait'));
		} finally {
			await page.close();
		}
	});

	it('takes its text and its symbol out before it brings the ones of the wait in, takes its arrow, and shows nothing before 300 ms', async () => {
		const page = await open();
		try {
			const [starts, ends] = [await frames(page, true), await frames(page, false)];
			for (const id of CASES) {
				const all = [...starts[id], ...ends[id]];
				expect(all.filter((one) => (one.text > 0 && one.wait > 0) || (one.symbol > 0 && one.running > 0)), id).toEqual([]);
				expect(starts[id].at(-1), id).toMatchObject({ text: id === 'same' ? 1 : 0, symbol: 0, running: 1, arrow: 0 });
				expect(starts[id].filter((one) => one.at < 295 && (one.text < 1 || one.symbol < 1 || one.arrow < 1 || one.wait > 0 || one.running > 0)), id).toEqual([]);
			}
		} finally {
			await page.close();
		}
	});

	it('is heard with one text at a time, and as busy', async () => {
		const page = await open();
		try {
			const names = async () => Object.fromEntries(await Promise.all([...CASES, 'off'].map(async (id) => [id, (await page.raw.locator(`#${id} .t-notice`).ariaSnapshot()).match(/"(.*?)"/)?.[1]])));
			const rest = await names();
			expect(rest).toMatchObject({ short: 'Activa los avisos Toca para recibirlos.', own: 'Activa los avisos Toca para recibirlos.', untitled: 'Toca para recibirlos.' });
			await frames(page, true);
			expect(await names()).toEqual({ ...rest, short: 'Activa los avisos Activando…', own: 'Activa los avisos Activando…', 'long-text': 'Activa los avisos Activando…', 'long-wait': expect.stringContaining('Te avisamos en cuanto'), untitled: 'Activando…' });
			expect(await page.raw.locator('.t-notice[aria-busy="true"]').count()).toBe(CASES.length);
			await frames(page, false);
			expect(await names()).toEqual(rest);
		} finally {
			await page.close();
		}
	});

	it('keeps the focus and does nothing with Enter nor a touch, from the first instant', async () => {
		const page = await open();
		try {
			const notice = page.raw.locator('#short .t-notice');
			await notice.focus();
			await page.raw.evaluate(() => (window as unknown as { wait: (on: boolean) => void }).wait(true));
			const touched = async () => {
				await page.raw.keyboard.press('Enter');
				await notice.click({ force: true });
			};
			await touched();
			await page.raw.waitForSelector('#short [aria-busy="true"]');
			await touched();
			expect(await notice.evaluate((one) => one === document.activeElement)).toBe(true);
			expect(await page.raw.textContent('#taps')).toBe('0');
		} finally {
			await page.close();
		}
	});

	it('turns only its symbol, and stands still with less motion, where it changes the same', async () => {
		for (const reducedMotion of [false, true]) {
			const page = await open({ reducedMotion });
			try {
				const starts = await frames(page, true);
				expect(await page.raw.locator('#short .t-ico--running > path').evaluate((one) => getComputedStyle(one).animationName)).toBe(reducedMotion ? 'none' : 't-spin');
				expect(starts.short.at(-1)).toMatchObject({ text: 0, wait: 1, symbol: 0, running: 1, arrow: 0 });
				// What goes out shrinks a little, and with less motion it only fades
				expect(await page.raw.locator('#short .t-swap > .is-out').evaluate((one) => getComputedStyle(one).scale === 'none')).toBe(reducedMotion);
			} finally {
				await page.close();
			}
		}
	});

	it('looks only off when it is disabled too', async () => {
		const page = await open();
		try {
			await frames(page, true);
			expect(await page.style('#off .t-notice', ['opacity'])).toEqual({ opacity: '0.5' });
			expect(await page.raw.locator('#off').innerText()).not.toContain('Activando…');
			expect(await page.style('#off .chev', ['opacity'])).toEqual({ opacity: '1' });
		} finally {
			await page.close();
		}
	});

	// WebKit has no forced colors to emulate
	it.skipIf(currentEngine() === 'webkit')('paints the symbol that turns with the color of the text with forced colors', async () => {
		const page = await open({ prepare: (raw) => raw.emulateMedia({ forcedColors: 'active' }) });
		try {
			await frames(page, true);
			const [symbol, text] = await page.raw.locator('#short .t-notice').evaluate((one) => [getComputedStyle(one.querySelector('.t-ico--running > path')!).stroke, getComputedStyle(one).color]);
			expect(symbol).toBe(text);
		} finally {
			await page.close();
		}
	});
});
