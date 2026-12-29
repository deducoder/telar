import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { codeIn, demoOf, drawnIn, flip, leads } from './tried';

afterAll(closeHarness);

describe('the page of Switch in the manual', () => {
	it.each([320, 390, 1280])('is tried with its controls in a box that stays as tall, with the piece whole and in its middle, at %i', async (width) => {
		const page = await openManual('components/switch', { width, height: 844, touch: width < 720 });
		try {
			const first = await drawnIn(page, 'try-switch', '.t-group');
			expect(first).toMatchObject({ middle: true, inside: true });
			for (const name of ['Error', 'Segunda línea', 'Encendido', 'Desactivado']) {
				await flip(page, 'try-switch', name);
				expect(await drawnIn(page, 'try-switch', '.t-group'), name).toEqual(first);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says in its code what is chosen, and holds each state in the table', async () => {
		const page = await openManual('components/switch', { width: 1280, height: 844 });
		try {
			await flip(page, 'try-switch', 'Desactivado');
			await expect.poll(() => codeIn(page, 'try-switch')).toMatch(/\bdisabled\b/);
			expect(await demoOf(page, 'try-switch').locator('[data-stage]').getByRole('switch').isDisabled()).toBe(true);
			const table = page.raw.locator('[data-state-table]');
			for (const held of ['is-hover', 'is-focus']) expect(await table.locator(`.t-switch.${held}`).count(), held).toBe(2);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes the badge of its detail at the touch, and is turned on once its reason is gone', async () => {
		const page = await openManual('components/switch', { width: 390, height: 844, touch: true });
		try {
			const detail = demoOf(page, 'in-a-detail');
			await detail.getByRole('switch').click();
			await expect.poll(() => detail.locator('.t-badge').innerText()).toBe('En pausa');
			const reason = demoOf(page, 'disabled-with-its-reason');
			expect(await reason.getByRole('switch').isDisabled()).toBe(true);
			await reason.getByRole('button', { name: 'Agregar cuenta' }).click();
			expect(await reason.getByRole('switch').isDisabled()).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers to the addresses it had, in the page and from a screen of its own', () =>
		leads('switch', [['?doc=components/switch#switch', '#try-it'], ['?doc=components/switch#demo-switch', '#try-it'], ['?screen=components/switch/switch', '#try-it'], ['?doc=components/switch#switch-props', '#props'], ['?doc=components/switch#error', '#error']]), 90000);
});
