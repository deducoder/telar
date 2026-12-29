import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { codeIn, demoOf, drawnIn, flip, leads } from './tried';

afterAll(closeHarness);

describe('the page of Checkbox in the manual', () => {
	it.each([320, 390, 1280])('is tried with its controls in a box that stays as tall, with the piece whole and in its middle, at %i', async (width) => {
		const page = await openManual('components/checkbox', { width, height: 844, touch: width < 720 });
		try {
			const first = await drawnIn(page, 'try-checkbox', '.t-field');
			expect(first).toMatchObject({ middle: true, inside: true });
			for (const name of ['Con enlaces', 'Ayuda', 'Error', 'Segunda línea', 'Desactivada']) {
				await flip(page, 'try-checkbox', name);
				expect(await drawnIn(page, 'try-checkbox', '.t-field'), name).toEqual(first);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says in its code what is chosen, and holds each state in the table', async () => {
		const page = await openManual('components/checkbox', { width: 1280, height: 844 });
		try {
			await flip(page, 'try-checkbox', 'Error');
			await expect.poll(() => codeIn(page, 'try-checkbox')).toMatch(/submitted\s+\d*\s*error="Acepta los términos para continuar\."/);
			await demoOf(page, 'try-checkbox').locator('[data-stage]').getByText('Acepta los términos para continuar.').waitFor();
			await flip(page, 'try-checkbox', 'Con enlaces');
			await expect.poll(() => codeIn(page, 'try-checkbox')).toContain('<Link inline href="#terminos">términos</Link>');
			expect(await codeIn(page, 'try-checkbox')).not.toMatch(/\{#if|props/);
			const table = page.raw.locator('[data-state-table]');
			for (const held of ['is-hover', 'is-focus']) expect(await table.locator(`.t-check.${held}`).count(), held).toBeGreaterThan(0);
			expect(await table.locator('.t-check:disabled').count()).toBe(2);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lets the box be marked once its reason is gone', async () => {
		const page = await openManual('components/checkbox', { width: 390, height: 844, touch: true });
		try {
			const demo = demoOf(page, 'disabled-with-its-reason');
			expect(await demo.getByRole('checkbox').isDisabled()).toBe(true);
			await demo.getByRole('button', { name: 'Invitar a alguien' }).click();
			expect(await demo.getByRole('checkbox').isDisabled()).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);

	it('answers to the addresses it had, in the page and from a screen of its own', () =>
		leads('checkbox', [['?doc=components/checkbox#checkbox', '#try-it'], ['?doc=components/checkbox#demo-checkbox', '#try-it'], ['?screen=components/checkbox/checkbox', '#try-it'], ['?doc=components/checkbox#checkbox-props', '#props'], ['?doc=components/checkbox#links', '#links'], ['?doc=components/checkbox#error', '#error']]), 90000);
});
