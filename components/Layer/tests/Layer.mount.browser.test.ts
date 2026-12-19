import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import { playing, type Playing } from '../../../tests/repo/browser/motion';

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
