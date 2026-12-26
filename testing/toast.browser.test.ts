import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';
import { toast } from './index.js';

afterAll(closeHarness);

describe('the toast helper of @deducoder/telar/testing', () => {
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

	it('waits until it is gone by itself', async () => {
		const page = await openFixture('ToastHelperFixture');
		const told = toast(page.raw);
		await page.raw.click('#save');
		await told.shown();
		await told.gone();
		expect(await page.raw.getByRole('status').count()).toBe(0);
		await page.close();
	}, 20000);

	it('waits the life of the toast and its exit, also when the mouse was left on it', async () => {
		const page = await openFixture('ToastHelperFixture');
		const told = toast(page.raw);
		await page.raw.click('#save');
		await told.shown();
		const box = (await told.root.boundingBox())!;
		await page.raw.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
		await told.gone();
		expect(await page.raw.locator('.t-toast').count()).toBe(0);
		await page.close();
	}, 20000);
});
