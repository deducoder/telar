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
