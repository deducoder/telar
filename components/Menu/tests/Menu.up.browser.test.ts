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

describe('menu folding back into its button', () => {
	const FULL = 'calc(100% - 44px)';
	const HALF = 'calc(50% - 22px)';
	// The browser writes the same left and right once.
	const fold = (top: string, right: string, bottom: string, left: string) => `inset(${top} ${right} ${bottom} ${left === right ? '' : left + ' '}round 16px)`;

	it('folds to the top corner when it opens downward, as it does today', async () => {
		const page = await openFixture('MenuFixture', { width: 360, height: 700 });
		try {
			expect(await clip(page)).toBe(fold('0px', '0px', FULL, FULL));
		} finally {
			await page.close();
		}
	});

	it('folds to the bottom corner when it opens upward, and to the bottom left one with its start', async () => {
		const right = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom' } });
		try {
			await open(right);
			await close(right);
			expect(await clip(right)).toBe(fold(FULL, '0px', '0px', FULL));
		} finally {
			await right.close();
		}
		const left = await openFixture('MenuFixture', { width: 360, height: 700, props: { place: 'bottom', side: 'left' } });
		try {
			await open(left);
			await close(left);
			expect(await classes(left)).toContain('t-menu-wrap--start');
			expect(await clip(left)).toBe(fold(FULL, FULL, '0px', '0px'));
		} finally {
			await left.close();
		}
	});

	it('folds to the middle of the side its button touches when it is centered', async () => {
		const down = await openFixture('MenuFixture', { width: 360, height: 700, props: { center: '1' } });
		try {
			expect(await classes(down)).toContain('t-menu-wrap--center');
			expect(await clip(down)).toBe(fold('0px', HALF, FULL, HALF));
		} finally {
			await down.close();
		}
		const up = await openFixture('MenuFixture', { width: 360, height: 700, props: { center: '1', place: 'bottom' } });
		try {
			await open(up);
			await close(up);
			expect(await clip(up)).toBe(fold(FULL, HALF, '0px', HALF));
		} finally {
			await up.close();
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
