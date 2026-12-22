import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import { playing, type Playing } from '../../../tests/browser/motion';

afterAll(closeHarness);

const phone = { width: 360, height: 760 } as const;
const panelOf = (all: Playing[], cls: string) => all.find((one) => one.layer.includes(cls));

// A page that mounts a layer already open, or removes it when it closes, still gets the entrance and the exit of 05b Sheets
// and 12 Motion: they do not depend on the layer's own `open` changing.
const cases = [
	{ name: 'sheet', mount: '#mount-sheet', panel: 't-sheet', enter: 400, exit: 260, close: '.t-sheet-head button' },
	{ name: 'dialog', mount: '#mount-dialog', panel: 't-dialog', enter: 200, exit: 150, close: '.t-dialog .t-btn--secondary' },
	{ name: 'action sheet', mount: '#mount-actions', panel: 't-actsheet', enter: 400, exit: 260, close: '.t-actsheet .t-sheet-head button' }
];

describe.each(cases)('$name mounted open by its page', ({ mount, panel, enter, exit, close }) => {
	it('plays its entrance and the veil appears', async () => {
		const page = await openFixture('MountedLayersFixture', phone);
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('${mount}').click()`))) as Playing[];
			expect(panelOf(all, panel)?.duration).toBe(enter);
			expect(panelOf(all, 't-veil')?.duration).toBe(enter);
		} finally {
			await page.close();
		}
	});

	it('plays its exit before it disappears when its page removes it', async () => {
		const page = await openFixture('MountedLayersFixture', phone);
		try {
			await page.raw.click(mount);
			await page.raw.waitForFunction((cls) => document.querySelector(`.${cls}`)?.getAnimations().length === 0, panel);
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('${close}').click()`))) as Playing[];
			expect(panelOf(all, panel)?.duration).toBe(exit);
			expect(panelOf(all, 't-veil')?.duration).toBe(exit);
			await page.raw.waitForFunction((cls) => !document.querySelector(`.${cls}`), panel);
		} finally {
			await page.close();
		}
	});
});

describe('entrance first frame', () => {
	it('moves the sheet with the translate property, so it never reads the resting transform', async () => {
		const page = await openFixture('MountedLayersFixture', phone);
		try {
			const all = (await page.raw.evaluate(playing(`() => document.querySelector('#mount-sheet').click()`))) as Playing[];
			const frames = panelOf(all, 't-sheet')!.frames.join(' ');
			expect(frames).not.toContain('matrix');
		} finally {
			await page.close();
		}
	});
});

describe('layers written one in the other and mounted open together', () => {
	it.each([
		['two', '', ['One', 'Two']],
		['three', '1', ['One', 'Two', 'Three']]
	] as const)('draws %s with no error, the deepest on top and with the focus, and Escape closes one at a time from it', async (_, deep, names) => {
		const page = await openFixture('NestedMountedLayersFixture', { ...phone, props: { deep } });
		const errors: string[] = [];
		page.raw.on('pageerror', (error) => errors.push(error.message));
		const top = () => page.raw.evaluate(() => document.elementFromPoint(180, 380)?.closest('[role="dialog"]')?.getAttribute('aria-label'));
		try {
			await page.raw.reload();
			await page.raw.waitForFunction(() => Array.from(document.querySelectorAll('.t-dialog')).every((one) => one.getAnimations().length === 0));
			await page.raw.waitForTimeout(100);
			expect(errors).toEqual([]);
			expect(await page.raw.locator('.t-dialog').count()).toBe(names.length);
			for (let left = names.length; left > 0; left--) {
				expect(await top()).toBe(names[left - 1]);
				expect(await page.raw.evaluate(() => document.activeElement?.textContent)).toBe(`In ${names[left - 1].toLowerCase()}`);
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForFunction((count) => document.querySelectorAll('.t-dialog').length === count, left - 1);
				await page.raw.waitForTimeout(100);
			}
		} finally {
			await page.close();
		}
	});
});
