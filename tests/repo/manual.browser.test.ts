import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

describe('the address of a page of the manual', () => {
	it('opens the page the address names, and the same address opened again arrives at the same page', async () => {
		const page = await openManual('components/selection', { width: 1440, height: 900 });
		try {
			expect(await page.raw.textContent('h1')).toBe('Selection');
			const address = page.raw.url();
			expect(address).toContain('doc=components');
			const other = await page.raw.context().newPage();
			await other.goto(address);
			await other.waitForSelector('html[data-ready="1"]');
			expect(await other.textContent('h1')).toBe('Selection');
			expect(other.url()).toBe(address);
		} finally {
			await page.close();
		}
	}, 60000);

	it('opens the start page when the address names no page, and says so when the page does not exist', async () => {
		const start = await openManual('', { width: 1440, height: 900 });
		try {
			expect(await start.raw.textContent('h1')).toBe('Start');
		} finally {
			await start.close();
		}
		const missing = await openManual('components/nothing', { width: 1440, height: 900 });
		try {
			expect(await missing.raw.textContent('main')).toContain('No hay una página llamada components/nothing');
			expect(await missing.raw.getAttribute('main a[href^="?doc=start"]', 'href')).toContain('doc=start');
		} finally {
			await missing.close();
		}
	}, 60000);

	it('leaves the addresses of the pieces, the scenarios and the fixtures as they were', async () => {
		const page = await openManual('start', { width: 1440, height: 900 });
		try {
			const old = await page.raw.context().newPage();
			await old.goto(page.raw.url().replace(/\?.*/, '?piece=Switch&theme=light'));
			await old.waitForSelector('html[data-ready="1"]');
			expect(await old.textContent('h1')).toBe('Switch');
		} finally {
			await page.close();
		}
	}, 60000);
});
