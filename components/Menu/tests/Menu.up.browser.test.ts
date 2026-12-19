import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const open = async (page: Page) => {
	await page.raw.click('button[aria-haspopup="menu"]');
	await page.raw.waitForFunction(() => !document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
};
const close = async (page: Page) => {
	await page.raw.keyboard.press('Escape');
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.classList.contains('is-closed'));
	await page.raw.waitForFunction(() => document.querySelector('.t-menu-wrap')!.getAnimations({ subtree: true }).length === 0);
};
const classes = (page: Page) => page.attribute('.t-menu-wrap', 'class');
const clip = async (page: Page) => (await page.style('.t-menu', ['clipPath'])).clipPath;

describe('menu direction', () => {
	it('opens downward when there is room below its button', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700 });
		try {
			await open(page);
			expect(await classes(page)).not.toContain('t-menu-wrap--up');
			expect((await page.rect('.t-menu')).top).toBeGreaterThan((await page.rect('button[aria-haspopup="menu"]')).bottom);
		} finally {
			await page.close();
		}
	});

	it('opens upward when its height plus 8 does not fit below its button', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom' } });
		try {
			await open(page);
			expect(await classes(page)).toContain('t-menu-wrap--up');
			expect((await page.rect('.t-menu')).bottom).toBeLessThanOrEqual((await page.rect('button[aria-haspopup="menu"]')).top);
		} finally {
			await page.close();
		}
	});

	it('opens upward when a fixed bar covers the space below its button, and downward without the bar', async () => {
		const withBar = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'above-bar', bar: '1' } });
		try {
			await open(withBar);
			expect(await classes(withBar)).toContain('t-menu-wrap--up');
		} finally {
			await withBar.close();
		}
		const without = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'above-bar' } });
		try {
			await open(without);
			expect(await classes(without)).not.toContain('t-menu-wrap--up');
		} finally {
			await without.close();
		}
	});

	it('keeps the direction it opened with when the room changes', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom' } });
		try {
			await open(page);
			expect(await classes(page)).toContain('t-menu-wrap--up');
			await page.raw.setViewportSize({ width: 360, height: 1600 });
			await page.raw.waitForTimeout(100);
			expect(await classes(page)).toContain('t-menu-wrap--up');
		} finally {
			await page.close();
		}
	});
});

describe('menu going back the way it came', () => {
	const away = async (page: Page) => (await page.style('.t-menu-wrap', ['translate'])).translate;

	it('goes up 8 px when it opens downward', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700 });
		try {
			await open(page);
			await close(page);
			expect(await away(page)).toBe('0px -8px');
		} finally {
			await page.close();
		}
	});

	it('rises from below its place the first time it opens upward, never passing over its button', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom' } });
		try {
			const ys = await page.raw.evaluate(() => new Promise<number[]>((resolve) => {
				const wrap = document.querySelector<HTMLElement>('.t-menu-wrap')!;
				const seen: number[] = [];
				document.querySelector<HTMLElement>('button[aria-haspopup="menu"]')!.click();
				const frame = () => {
					if (!wrap.classList.contains('is-closed')) seen.push(Number(getComputedStyle(wrap).translate.split(' ')[1]?.replace('px', '') ?? 0));
					if (seen.length < 6) requestAnimationFrame(frame);
					else resolve(seen);
				};
				requestAnimationFrame(frame);
			}));
			expect(Math.min(...ys)).toBeGreaterThanOrEqual(0);
			expect(Math.max(...ys)).toBeGreaterThan(0);
		} finally {
			await page.close();
		}
	});

	it('goes down 8 px when it opens upward, at either side', async () => {
		for (const side of ['right', 'left']) {
			const page = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom', side } });
			try {
				await open(page);
				expect(await classes(page), side).toContain('t-menu-wrap--up');
				await close(page);
				expect(await away(page), side).toBe('0px 8px');
			} finally {
				await page.close();
			}
		}
	});

	it('keeps its place under its button when it is centered, and goes up and down the same', async () => {
		for (const place of ['top', 'bottom']) {
			const page = await openFixture('MenuFixture', { width: 360, height: 700, props: { center: '1', place } });
			try {
				await open(page);
				const button = await page.rect('button[aria-haspopup="menu"]');
				const menu = await page.rect('.t-menu');
				expect(menu.left + menu.width / 2, place).toBeCloseTo(button.left + button.width / 2, 0);
				await close(page);
				expect(await away(page), place).toBe(place === 'top' ? '0px -8px' : '0px 8px');
				expect(await clip(page), place).toBe('none');
			} finally {
				await page.close();
			}
		}
	});
});

describe.each(behaviorThemes)('menu trigger while the menu is open (%s)', (theme) => {
	it('is pressed, like 05 Interaction states, and goes back to normal when it closes', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700, theme });
		try {
			const fill = async () => (await page.style('button[aria-haspopup="menu"]', ['backgroundColor'])).backgroundColor;
			await page.raw.mouse.move(0, 0);
			const normal = await fill();
			await open(page);
			await page.raw.mouse.move(0, 0);
			expect(await page.attribute('button[aria-haspopup="menu"]', 'aria-expanded')).toBe('true');
			await page.raw.waitForTimeout(250);
			const pressed = await fill();
			expect(pressed).not.toBe(normal);
			await close(page);
			await page.raw.waitForTimeout(250);
			expect(await fill()).toBe(normal);
			await page.raw.evaluate(`document.querySelector('button[aria-haspopup="menu"]').classList.add('is-active')`);
			await page.raw.waitForTimeout(250);
			expect(await fill()).toBe(pressed);
		} finally {
			await page.close();
		}
	});
});
