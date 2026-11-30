import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/repo/browser/harness';
import { toast } from './index.js';

afterAll(closeHarness);

describe('the toast helper of telar/testing', () => {
	it('reads the text of the one that shows, even while the one before leaves', async () => {
		const page = await openFixture('ToastHelperFixture');
		const told = toast(page.raw);
		await page.raw.click('#save');
		await told.shown();
		expect(await told.text()).toBe('Guardado');
		await page.raw.click('#share');
		await told.shown();
		expect(await told.text()).toBe('Enlace copiado');
		await page.close();
	});

	it('runs its action and waits until it is gone', async () => {
		const page = await openFixture('ToastHelperFixture');
		const told = toast(page.raw);
		await page.raw.click('#save');
		await told.shown();
		await told.action();
		await told.gone();
		expect(await page.raw.locator('#undone').count()).toBe(1);
		expect(await page.raw.getByRole('status').count()).toBe(0);
		await page.close();
	});
});
