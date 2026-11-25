import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from './browser/harness';
import { playing, type Playing } from './browser/motion';

afterAll(closeHarness);

// The sheet of "En esta página" is the Telar sheet the menu of the manual opens: the same piece, over everything, the top bar too
const phone = { width: 390, height: 844, touch: true } as const;
const openers = { menu: 'button[aria-label="Menú"]', toc: '.t-tocrow' } as const;
type Which = keyof typeof openers;

const settled = (page: FixturePage) => page.raw.waitForFunction(() => document.querySelector('.t-sheet') !== null && document.getAnimations().length === 0);

/** What is drawn at the middle of the top bar and at the middle of the row, once the sheet has arrived. */
const over = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const at = (selector: string) => {
			const box = document.querySelector(selector)!.getBoundingClientRect();
			const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)!;
			return hit.closest('.t-sheet') ? 'sheet' : hit.closest('.t-veil') ? 'veil' : 'page';
		};
		const grab = document.querySelector('.t-sheet .grab')!.getBoundingClientRect();
		const veil = document.querySelector('.t-veil')!;
		return {
			bar: at('header.t-topbar'),
			row: at('.t-tocrow'),
			grab: [grab.width, grab.height],
			veil: [getComputedStyle(veil).backgroundColor, getComputedStyle(veil).opacity]
		};
	});

const open = async (page: FixturePage, which: Which) => {
	await page.raw.locator(openers[which]).tap();
	await settled(page);
};

for (const theme of ['light', 'dark'] as const) {
	describe(`the sheet of On this page in the manual on a phone, like the sheet of the menu (${theme})`, () => {
		it('covers the top bar and the row with its veil, with the handle on top', async () => {
			const seen: Record<string, Awaited<ReturnType<typeof over>>> = {};
			for (const which of ['menu', 'toc'] as const) {
				const page = await openManual('components/disclosure', { ...phone, theme });
				try {
					await open(page, which);
					seen[which] = await over(page);
				} finally {
					await page.close();
				}
			}
			// The menu is a full sheet, so its top is what is at the middle of the bar; On this page is a medium one, so it is its veil
			expect(seen.menu.bar).toBe('sheet');
			expect(seen.toc).toMatchObject({ bar: 'veil', row: 'veil' });
			expect(seen.toc.grab).toEqual([36, 4]);
			expect(seen.toc.grab).toEqual(seen.menu.grab);
			expect(seen.toc.veil).toEqual(seen.menu.veil);
			expect(seen.toc.veil[0]).not.toBe('rgba(0, 0, 0, 0)');
		}, 60000);

		it('rises from below with the motion of the menu sheet while its veil appears', async () => {
			const motion: Record<string, Playing[]> = {};
			for (const which of ['menu', 'toc'] as const) {
				const page = await openManual('components/disclosure', { ...phone, theme });
				try {
					motion[which] = (await page.raw.evaluate(playing(`() => document.querySelector('${openers[which]}').click()`))) as Playing[];
				} finally {
					await page.close();
				}
			}
			const parts = (all: Playing[]) => all.map(({ layer, ...rest }) => ({ part: layer.includes('t-veil') ? 'veil' : 'sheet', ...rest }));
			expect(parts(motion.toc)).toEqual(parts(motion.menu));
			const sheet = parts(motion.toc).find((one) => one.part === 'sheet')!;
			expect(sheet.duration).toBe(400);
			expect([sheet.frames[0], sheet.frames.at(-1)]).toEqual(['translateY(100%)', 'translateY(0%)']);
		}, 60000);

		it('closes with a tap on the veil over the top bar, as the menu sheet does, and leaves the page where it was', async () => {
			for (const which of ['menu', 'toc'] as const) {
				const page = await openManual('components/disclosure', { ...phone, theme });
				try {
					await open(page, which);
					const address = page.raw.url();
					const bar = await page.rect('header.t-topbar');
					await page.raw.touchscreen.tap(bar.left + bar.width / 2, bar.top + 12);
					await page.raw.waitForSelector('.t-sheet', { state: 'detached', timeout: 5000 });
					expect(page.raw.url(), which).toBe(address);
				} finally {
					await page.close();
				}
			}
		}, 60000);

		it('closes with Escape and with a drag of its head down, and gives the focus back to the row', async () => {
			const page = await openManual('components/disclosure', { ...phone, theme });
			try {
				await open(page, 'toc');
				await page.raw.keyboard.press('Escape');
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction(() => document.activeElement?.matches('.t-tocrow'));
				await open(page, 'toc');
				const head = await page.rect('.t-sheet .t-sheet-head h4');
				await page.swipe({ x: head.left + head.width / 2, y: head.top + 4 }, { x: head.left + head.width / 2, y: head.top + 320 });
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
			} finally {
				await page.close();
			}
		}, 60000);

		it('still goes to the section that is tapped and closes', async () => {
			const page = await openManual('components/disclosure', { ...phone, theme, reducedMotion: true });
			try {
				await open(page, 'toc');
				await page.raw.locator('.t-sheet nav a', { hasText: 'Rules' }).tap();
				await page.raw.waitForSelector('.t-sheet', { state: 'detached' });
				await page.raw.waitForFunction(() => document.querySelector('.t-tocrow b')?.textContent === 'Rules');
				expect(new URL(page.raw.url()).hash).toBe('#rules');
			} finally {
				await page.close();
			}
		}, 60000);
	});
}
