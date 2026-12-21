import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const DESKTOP = { width: 1440, height: 900 };

describe('the address of a page of the manual', () => {
	it('opens that page directly, and opens it again on reload', async () => {
		const page = await openManual('components/buttons', DESKTOP);
		try {
			expect(await page.raw.textContent('h1')).toBe('Buttons');
			await page.raw.reload();
			await page.raw.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await page.raw.textContent('h1')).toBe('Buttons');
			expect(new URL(page.raw.url()).searchParams.get('doc')).toBe('components/buttons');
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('a link of the manual opened with command or control', () => {
	// Command on a Mac and Control elsewhere: the key the system of the person opens a new tab with
	it('opens its page in another tab and leaves this one as it was', async () => {
		const page = await openManual('start', DESKTOP);
		try {
			const before = page.raw.url();
			const link = page.raw.locator('.menu a', { hasText: 'Typography' });
			const [tab] = await Promise.all([page.raw.context().waitForEvent('page'), link.click({ modifiers: ['ControlOrMeta'] })]);
			await tab.waitForSelector('html[data-ready="1"]', { state: 'attached' });
			expect(await tab.textContent('h1')).toBe('Typography');
			expect(page.raw.url()).toBe(before);
			expect(await page.raw.textContent('h1')).toBe('Start');
			await tab.close();
		} finally {
			await page.close();
		}
	}, 60000);
});

describe('another page of the manual opened from a page whose address asks for a theme', () => {
	it('keeps that theme and carries it in its address', async () => {
		const page = await openManual('start', { ...DESKTOP, theme: 'dark' });
		try {
			await page.raw.locator('.menu a', { hasText: 'Typography' }).click();
			await page.raw.waitForURL(/doc=foundations\/typography/);
			await page.raw.waitForFunction(() => document.querySelector('h1')?.textContent === 'Typography');
			expect(new URL(page.raw.url()).searchParams.get('theme')).toBe('dark');
			expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe('dark');
		} finally {
			await page.close();
		}
	}, 60000);
});
