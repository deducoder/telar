import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';

afterAll(closeHarness);

async function opened(side: 'left' | 'right') {
	const page = await openFixture('MenuFixture', { width: 360, height: 760, props: { side } });
	await page.raw.click('button[aria-haspopup="menu"]');
	await page.raw.waitForSelector('.t-menu');
	return page;
}

describe('menu placement', () => {
	it('aligns to the right edge of a trigger that sits on the right of the screen', async () => {
		const page = await opened('right');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.right).toBeCloseTo(trigger.right, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
			expect(menu.right).toBeLessThanOrEqual(360);
		} finally {
			await page.close();
		}
	});

	it('aligns to the left edge when the right edge would leave the screen', async () => {
		const page = await opened('left');
		try {
			const trigger = await page.rect('button[aria-haspopup="menu"]');
			const menu = await page.rect('.t-menu');
			expect(menu.left).toBeCloseTo(trigger.left, 0);
			expect(menu.left).toBeGreaterThanOrEqual(0);
		} finally {
			await page.close();
		}
	});
});

for (const theme of ['light', 'dark']) {
	describe(`menu disabled option (${theme})`, () => {
		async function withOff(off: string) {
			const page = await openFixture('MenuFixture', { theme, width: 360, height: 760, props: { off } });
			await page.raw.click('button[aria-haspopup="menu"]');
			await page.raw.waitForSelector('.t-menu');
			return page;
		}
		const OFF = '.t-menu button.is-off';

		it('shows icon and text muted, loses the red of a destructive option and has no hover', async () => {
			const page = await withOff('short');
			try {
				const muted = await page.evaluate<string>(`getComputedStyle(document.querySelector('.t-menu')).getPropertyValue('--text-muted').trim()`);
				const text = await page.style(OFF, ['color', 'backgroundColor']);
				const rgb = await page.evaluate<string>(`(()=>{const e=document.createElement('i');e.style.color='${muted}';document.body.append(e);const c=getComputedStyle(e).color;e.remove();return c})()`);
				expect(text.color).toBe(rgb);
				expect(text.color).not.toBe((await page.style('.t-menu button:not(.is-off)', ['color'])).color);
				await page.raw.hover(OFF);
				expect((await page.style(OFF, ['backgroundColor'])).backgroundColor).toBe('rgba(0, 0, 0, 0)');
			} finally {
				await page.close();
			}
		});

		it('puts the reason on a second line of 13/18', async () => {
			const page = await withOff('short');
			try {
				const small = await page.style(`${OFF} small`, ['fontSize', 'lineHeight']);
				expect(small.fontSize).toBe('13px');
				expect(small.lineHeight).toBe('18px');
				const label = await page.rect(`${OFF} .t-menu-two`);
				const reason = await page.rect(`${OFF} small`);
				expect(Math.round(reason.height)).toBe(18);
				expect(reason.top).toBeGreaterThanOrEqual(label.top + 22);
			} finally {
				await page.close();
			}
		});

		it('lets a long reason take two lines and grows the menu to 296 at most', async () => {
			const page = await withOff('long');
			try {
				expect(Math.round((await page.rect('.t-menu')).width)).toBe(296);
				expect(Math.round((await page.rect(`${OFF} small`)).height)).toBe(36);
			} finally {
				await page.close();
			}
		});
	});
}
