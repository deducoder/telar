import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, still, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const BUTTON = 'button[aria-label="Descargar el recibo"]';
const show = async (page: FixturePage) => {
	await page.raw.hover(BUTTON);
	await page.raw.waitForFunction(() => {
		const tip = document.querySelector<HTMLElement>('.t-tip')!;
		return tip.style.visibility === 'visible' && getComputedStyle(tip).opacity === '1';
	});
};
const isShown = (page: FixturePage) => page.raw.evaluate(() => document.querySelector<HTMLElement>('.t-tip')!.style.visibility === 'visible');
const whole = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const tip = document.querySelector('.t-tip')!;
		const { left, right, top, bottom } = tip.getBoundingClientRect();
		return [left + 4, right - 4].every((x) => [top + 4, bottom - 4].every((y) => document.elementFromPoint(x, y) === tip));
	});
const frames = (page: FixturePage) => page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

describe('a tooltip inside what scrolls', () => {
	it.each([
		{ name: 'the head of a short dialog', props: { box: 'head' }, layer: '.t-dialog', width: 640, height: 320 },
		{ name: 'the foot of a short dialog', props: { box: 'foot' }, layer: '.t-dialog', width: 640, height: 320 },
		{ name: 'the content of a panel', props: { box: 'panel' }, layer: '.t-sidepanel-body', width: 1440, height: 900 },
		{ name: 'the start of a box', props: { center: '1' }, layer: '#zone', width: 1024, height: 900 }
	])('is whole in $name, centered 8 over its button', async ({ props, layer, width, height }) => {
		const page = await openFixture('MenuBoxFixture', { width, height, props });
		try {
			await page.raw.waitForSelector(BUTTON);
			await still(page.raw, layer);
			await show(page);
			expect(await whole(page)).toBe(true);
			const [button, tip] = [await page.rect(BUTTON), await page.rect('.t-tip')];
			expect(button.top - tip.bottom).toBeCloseTo(8, 0);
			expect((tip.left + tip.right) / 2).toBeCloseTo((button.left + button.right) / 2, 0);
		} finally {
			await page.close();
		}
	});

	it('keeps the place it had where it was already whole', async () => {
		const place = async (over: boolean) => {
			const page = await openFixture('MenuBoxFixture', {
				width: 1024,
				height: 900,
				props: { before: '100', after: '900' },
				prepare: async (page) => {
					if (!over) await page.addInitScript(() => void delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover);
				}
			});
			try {
				await page.raw.waitForSelector(BUTTON);
				await show(page);
				const { left, top, width, height } = await page.rect('.t-tip');
				return { left, top, width, height, whole: await whole(page) };
			} finally {
				await page.close();
			}
		};
		const [before, after] = [await place(false), await place(true)];
		expect([before.whole, after.whole]).toEqual([true, true]);
		for (const side of ['left', 'top', 'width', 'height'] as const) expect(after[side], side).toBeCloseTo(before[side], 1);
	});

	it('goes with its button when the box scrolls, and goes away when its button does', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 1024, height: 900, props: { before: '100', after: '900' } });
		const scroll = (to: number) => page.raw.evaluate((to) => void (document.querySelector('#zone')!.scrollTop = to), to);
		try {
			await page.raw.waitForSelector(BUTTON);
			// By the keyboard, so a pointer that the button leaves behind hides nothing
			await page.raw.keyboard.press('Tab');
			await page.raw.focus(BUTTON);
			await page.raw.waitForFunction(() => document.querySelector<HTMLElement>('.t-tip')!.style.visibility === 'visible');
			await scroll(95);
			await frames(page);
			expect((await page.rect(BUTTON)).top - (await page.rect('.t-tip')).bottom).toBeCloseTo(8, 0);
			expect(await whole(page)).toBe(true);
			await scroll(400);
			await page.raw.waitForFunction(() => document.querySelector<HTMLElement>('.t-tip')!.style.visibility === 'hidden', undefined, { timeout: 2000 });
		} finally {
			await page.close();
		}
	});

	it('is whole too when what cuts it comes after it, as with the focus that a layer gives while it arrives', async () => {
		const page = await openFixture('MenuBoxFixture', { width: 1024, height: 900, props: { center: '1' } });
		const overflow = (value: string) => page.raw.evaluate((value) => void (document.querySelector<HTMLElement>('#zone')!.style.overflow = value), value);
		try {
			await page.raw.waitForSelector(BUTTON);
			await overflow('visible');
			await show(page);
			expect(await page.attribute('.t-tip', 'popover')).toBe(null);
			await overflow('auto');
			await frames(page);
			expect(await whole(page)).toBe(true);
		} finally {
			await page.close();
		}
	});

	// By the frame that sees its layer leave, or before it by the focus that leaves first
	it.each(['pointer', 'keyboard'])('goes with the layer that the product closes, shown by the %s', async (by) => {
		const page = await openFixture('MenuBoxFixture', { width: 640, height: 320, props: { box: 'head' } });
		try {
			await page.raw.waitForSelector(BUTTON);
			await still(page.raw, '.t-dialog');
			await show(page);
			await page.raw.evaluate((by) => {
				document.querySelector<HTMLElement>('#close-box')!.click();
				if (by === 'keyboard') (document.activeElement as HTMLElement).blur();
			}, by);
			await frames(page);
			expect((await page.raw.locator('.t-tip').count()) === 0 || !(await isShown(page))).toBe(true);
		} finally {
			await page.close();
		}
	});
});
