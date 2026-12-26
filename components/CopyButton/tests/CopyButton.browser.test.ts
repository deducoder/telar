import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

const phone = (options: { reducedMotion?: boolean } = {}) => openFixture('CopyButtonFixture', { width: 390, height: 844, touch: true, ...options });
/** What a screen reader hears of the button. */
const said = (page: Page, id: string) => page.raw.locator(`#${id} + [role="status"]`).textContent();

/** The browser does not give the clipboard. What the old command takes is what is selected at that moment. With `old: false` it does not work either. */
const refuseClipboard = (page: Page, old = true) =>
	page.raw.evaluate((old) => {
		const holder = window as unknown as { copied: string[] };
		holder.copied = [];
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
		document.addEventListener('copy', () => holder.copied.push((document.activeElement as HTMLTextAreaElement).value));
		if (!old) document.execCommand = () => false;
	}, old);
const taken = (page: Page) => page.raw.evaluate(() => (window as unknown as { copied: string[] }).copied);

const buttons = (page: Page, foot: string) => page.raw.locator(`#${foot} > .t-btn`).evaluateAll((all) => all.map((one) => one.getBoundingClientRect().width));

describe('what a screen reader hears of CopyButton takes no place in the box it is in', () => {
	it('fills the foot of a card when it is alone, and shares it in halves with another button', async () => {
		const page = await openFixture('CopyButtonPlacesFixture', { width: 390, height: 1000, touch: true });
		try {
			const [alone] = await buttons(page, 'plain-alone');
			const foot = (await page.rect('#plain-alone')).width;
			expect(alone).toBe(foot);
			expect(await buttons(page, 'copy-alone')).toEqual([foot]);
			for (const pair of ['copy-pair', 'copies-pair']) {
				expect(await buttons(page, pair), pair).toEqual([(foot - 8) / 2, (foot - 8) / 2]);
				expect((await page.rect(`#${pair}`)).height, `${pair}: one row`).toBe((await page.rect('#plain-alone')).height);
			}
		} finally {
			await page.close();
		}
	});

	it('leaves the same room under it as a button at the end of the fields a card opens', async () => {
		const page = await openFixture('CopyButtonPlacesFixture', { width: 390, height: 1000, touch: true });
		try {
			const under = async (id: string) => (await page.rect(`#${id}`)).bottom - (await page.rect(`#${id} .t-btn`)).bottom;
			expect(await under('fields-plain')).toBe(16);
			expect(await under('fields-copy')).toBe(16);
		} finally {
			await page.close();
		}
	});

	it('ends a sheet of a desktop as a small button does: with nothing to scroll', async () => {
		const body = async (end: string) => {
			const page = await openFixture('CopyButtonPlacesFixture', { width: 1280, height: 800, props: { end } });
			try {
				await page.raw.click('#open');
				await page.raw.locator('#end').waitFor();
				await page.raw.waitForFunction(() => document.getAnimations().length === 0);
				return await page.raw.locator('.t-sheet .body').evaluate((one) => ({ scroll: one.scrollHeight, client: one.clientHeight, under: one.getBoundingClientRect().bottom - one.querySelector('#end')!.getBoundingClientRect().bottom }));
			} finally {
				await page.close();
			}
		};
		const plain = await body('plain');
		expect(plain.scroll).toBe(plain.client);
		expect(await body('copy')).toEqual(plain);
	});
});

describe('CopyButton with only its icon', () => {
	it('is an icon button of 44 with no text to see, and its name to hear', async () => {
		const page = await phone();
		try {
			const button = page.raw.getByRole('button', { name: 'Copiar correo', exact: true });
			expect(await button.getAttribute('id')).toBe('icon');
			expect(await button.innerText()).toBe('');
			const { width, height } = await page.rect('#icon');
			expect([width, height]).toEqual([44, 44]);
			expect((await page.rect('#icon .t-ico')).width).toBe(24);
			await refuseClipboard(page);
			await button.click();
			await expect.poll(() => said(page, 'icon')).toBe('Copiado');
			expect(await button.count(), 'its name stays').toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('what CopyButton copies', () => {
	it('is in the clipboard of the browser, ready to paste', async () => {
		const page = await phone();
		try {
			// Chromium lets a test read the real clipboard; WebKit does not, so there the call to it is recorded
			if (page.engine === 'chromium') await page.raw.context().grantPermissions(['clipboard-read', 'clipboard-write']);
			else await page.raw.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void Object.assign(window, { copied: text }) } }));
			await page.raw.click('#copy');
			await expect.poll(() => said(page, 'copy')).toBe('Copiado');
			expect(await page.raw.evaluate((real) => (real ? navigator.clipboard.readText() : (window as unknown as { copied: string }).copied), page.engine === 'chromium')).toBe('hola@example.com');
		} finally {
			await page.close();
		}
	});

	it('is copied with the old command when the browser does not give the clipboard, also inside a dialog that lets nothing outside it take the focus', async () => {
		const page = await phone();
		try {
			await refuseClipboard(page);
			await page.raw.click('#open');
			await page.raw.locator('#inside').waitFor();
			await page.raw.waitForFunction(() => document.getAnimations().length === 0);
			await page.raw.locator('#inside').focus();
			await page.raw.keyboard.press('Enter');
			await expect.poll(() => said(page, 'inside')).toBe('Copiado');
			expect(await taken(page)).toEqual(['MURAL-27']);
			expect(await page.raw.evaluate(() => document.activeElement?.id)).toBe('inside');
			expect(await page.raw.locator('textarea').count()).toBe(0);
			expect(await page.raw.locator('dialog:modal').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

/** Presses the button and gives what moves in it when its answer comes: each property of each part that changes, when it starts and when it ends. */
const moves = (page: Page) =>
	page.raw.evaluate(
		() =>
			new Promise<{ part: string; property: string; start: number; end: number }[]>((resolve) => {
				const button = document.querySelector<HTMLElement>('#copy')!;
				new MutationObserver((_, watcher) => {
					watcher.disconnect();
					resolve(
						[...button.querySelectorAll('.t-swap > *')].flatMap((node) =>
							node.getAnimations().map((one) => {
								const { delay = 0, endTime } = one.effect!.getComputedTiming();
								const place = [...node.parentElement!.children].indexOf(node);
								return { part: `${node.localName === 'svg' ? 'icon' : 'text'} ${['copy', 'copied', 'error'][place]}`, property: (one as CSSTransition).transitionProperty, start: delay, end: Number(endTime) };
							})
						)
					);
				}).observe(button, { subtree: true, attributes: true, attributeFilter: ['class'] });
				button.click();
			})
	);

describe('how CopyButton changes', () => {
	it('takes its icon out and then brings the check in, and the text only fades', async () => {
		const page = await phone();
		try {
			await refuseClipboard(page);
			const seen = (await moves(page)).filter((one) => one.property !== 'visibility');
			const of = (part: string) => seen.filter((one) => one.part === part);
			expect(of('icon copy').map((one) => one.property).sort()).toEqual(['opacity', 'scale']);
			expect(of('icon copied').map((one) => one.property).sort()).toEqual(['opacity', 'scale']);
			expect(of('text copy').map((one) => one.property)).toEqual(['opacity']);
			expect(of('text copied').map((one) => one.property)).toEqual(['opacity']);
			for (const kind of ['icon', 'text']) for (const come of of(`${kind} copied`)) for (const go of of(`${kind} copy`)) expect(come.start, `${kind} ${come.property}`).toBeGreaterThanOrEqual(go.end);
			expect(seen.filter((one) => one.part.endsWith('error'))).toEqual([]);
		} finally {
			await page.close();
		}
	});

	it('only fades with less motion', async () => {
		const page = await phone({ reducedMotion: true });
		try {
			await refuseClipboard(page);
			expect((await moves(page)).filter((one) => one.property === 'scale')).toEqual([]);
			await expect.poll(() => said(page, 'copy')).toBe('Copiado');
		} finally {
			await page.close();
		}
	});

	it('is also as wide as what it says once it copied, when that is its longest text', async () => {
		const page = await phone();
		try {
			const places = async () => [await page.rect('#long'), await page.rect('#beside-long')].map(({ left, width, height }) => ({ left, width, height }));
			const before = await places();
			const [label, copied, error] = await page.raw.locator('#long .t-swap--text > span').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().width));
			expect(copied).toBeGreaterThan(Math.max(label, error));
			expect((await page.rect('#long .t-swap--text')).width).toBe(copied);
			await refuseClipboard(page);
			await page.raw.click('#long');
			await expect.poll(() => said(page, 'long')).toBe('Ya está en tu portapapeles');
			await page.raw.waitForFunction(() => document.getAnimations().length === 0);
			expect(await places()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('is always as wide as its longest text, so it does not push what is beside it', async () => {
		const page = await phone();
		try {
			const places = async () => [await page.rect('#copy'), await page.rect('#beside')].map(({ left, width, height }) => ({ left, width, height }));
			const before = await places();
			expect(before[0].height).toBe(48);
			const longest = (await page.rect('#copy .t-swap--text > :last-child')).width;
			expect(longest).toBeGreaterThan((await page.rect('#copy .t-swap--text > :first-child')).width);
			expect((await page.rect('#copy .t-swap--text')).width).toBe(longest);
			await refuseClipboard(page);
			await page.raw.click('#copy');
			await expect.poll(() => said(page, 'copy')).toBe('Copiado');
			await page.raw.waitForFunction(() => document.getAnimations().length === 0);
			expect(await places()).toEqual(before);
			await refuseClipboard(page, false);
			await page.raw.click('#copy');
			await expect.poll(() => said(page, 'copy')).toBe('No se copió');
			await page.raw.waitForFunction(() => document.getAnimations().length === 0);
			expect(await places()).toEqual(before);
			await expect.poll(() => said(page, 'copy'), { timeout: 4000 }).toBe('');
			expect(await places()).toEqual(before);
		} finally {
			await page.close();
		}
	});
});
