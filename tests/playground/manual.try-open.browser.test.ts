import type { Page } from 'playwright';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

const ID = 'try-sheet';
const desk = { width: 1440, height: 900 };
const phone = { width: 390, height: 844, touch: true };
const box = (page: Page) => page.locator('[data-try]');
const panel = (page: Page) => box(page).getByRole('group', { name: 'Opciones de Sheet' });
const code = (page: Page) => box(page).locator('[data-code] .ln').evaluateAll((all) => all.map((one) => one.textContent!.replace(/^\d+/, '')).join('\n'));

async function open(options: OpenOptions): Promise<FixturePage> {
	const page = await openFixture('ManualTryOpenFixture', options);
	await page.raw.locator('[data-try] iframe').waitFor();
	return page;
}

describe('the example to try of a piece that opens over the page', () => {
	it.each([['a desktop', desk], ['a phone', phone]])('is open in its box, with its controls under it, on %s', async (_, options) => {
		const page = await open(options);
		try {
			const { frame } = await openPieceOf(page.raw, ID);
			expect(await frame.locator('.t-sheet[aria-modal="true"]').count()).toBe(1);
			const [stage, controls] = [(await box(page.raw).locator('[data-stage]').boundingBox())!, (await panel(page.raw).boundingBox())!];
			expect(controls.y).toBeGreaterThanOrEqual(stage.y + stage.height);
			expect(await page.raw.evaluate(() => [document.querySelectorAll('.t-sheet').length, document.documentElement.scrollWidth <= innerWidth])).toEqual([0, true]);
			// The sheet with everything in it fits: nothing of it has to be scrolled to be seen
			await panel(page.raw).getByRole('switch', { name: 'Con una sección' }).click();
			await frame.getByRole('button', { name: 'Avisos' }).waitFor();
			expect(await frame.locator('.t-sheet .body').evaluate((one) => one.scrollHeight - one.clientHeight)).toBeLessThanOrEqual(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes with its controls as it is, with what was written in it, and so does its code', async () => {
		const page = await open(desk);
		try {
			const { frame } = await openPieceOf(page.raw, ID);
			const sheet = frame.locator('.t-sheet');
			await sheet.evaluate((one) => ((one as unknown as { same: boolean }).same = true));
			await sheet.getByLabel('Nombre').fill('Otro nombre');
			const at = await page.raw.evaluate(() => scrollY);
			const low = (await sheet.boundingBox())!.height;
			await panel(page.raw).getByRole('combobox', { name: 'Altura' }).selectOption({ label: 'Completa' });
			await expect.poll(async () => (await sheet.boundingBox())!.height).toBeGreaterThan(low + 100);
			await panel(page.raw).getByRole('switch', { name: 'Pie' }).click();
			await expect.poll(() => sheet.locator('.t-sheet-foot').count()).toBe(0);
			await panel(page.raw).getByRole('combobox', { name: 'Cabecera' }).selectOption({ label: 'La tuya' });
			await sheet.getByRole('button', { name: 'Compartir' }).waitFor();
			expect(await sheet.evaluate((one) => (one as unknown as { same?: boolean }).same)).toBe(true);
			expect(await sheet.getByLabel('Nombre').inputValue()).toBe('Otro nombre');
			expect(await page.raw.evaluate(() => scrollY)).toBe(at);
			await expect.poll(() => code(page.raw)).toMatch(/<Sheet[^>]*\slabel="Editar elemento"\s+size="full"\s+bind:open/);
			expect(await code(page.raw)).not.toMatch(/snippet footer|closeLabel|#if/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('gives it a function too: it stays open while it says so', async () => {
		const page = await open(desk);
		try {
			const { frame } = await openPieceOf(page.raw, ID);
			await panel(page.raw).getByRole('switch', { name: 'Sigue abierta' }).click();
			await expect.poll(() => code(page.raw)).toContain('beforeclose={() => false}');
			await openPieceOf(page.raw, ID);
			await frame.getByRole('button', { name: 'Cerrar' }).click();
			await page.raw.keyboard.press('Escape');
			// A close that is let go would be on its way out by the next frame
			await frame.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect(await frame.locator('.t-sheet[aria-modal="true"]').evaluate((one) => (one as HTMLElement).inert || one.getAnimations().length > 0)).toBe(false);
			await panel(page.raw).getByRole('switch', { name: 'Sigue abierta' }).click();
			await expect.poll(() => code(page.raw)).not.toContain('beforeclose');
			await openPieceOf(page.raw, ID);
			await frame.getByRole('button', { name: 'Cerrar' }).click();
			await frame.locator('.t-sheet').waitFor({ state: 'detached' });
		} finally {
			await page.close();
		}
	}, 60000);

	it('goes back to how it opened with Reiniciar, open and in the mode of the page', async () => {
		const page = await open({ ...desk, theme: 'light' });
		try {
			const { frame } = await openPieceOf(page.raw, ID);
			await panel(page.raw).getByRole('switch', { name: 'Pie' }).click();
			await frame.getByLabel('Nombre').fill('Otro nombre');
			await box(page.raw).getByRole('button', { name: 'Cambiar el modo del ejemplo' }).click();
			await expect.poll(() => frame.locator('.telar').getAttribute('data-theme')).toBe('dark');
			await openPieceOf(page.raw, ID);
			await frame.getByRole('button', { name: 'Cerrar' }).click();
			await frame.locator('.t-sheet').waitFor({ state: 'detached' });
			await box(page.raw).getByRole('button', { name: 'Reiniciar ejemplo' }).click();
			await openPieceOf(page.raw, ID);
			expect(await frame.getByLabel('Nombre').inputValue()).toBe('Elemento uno');
			expect(await frame.locator('.t-sheet-foot').count()).toBe(1);
			expect(await frame.locator('.telar').getAttribute('data-theme')).toBe('light');
			await expect.poll(() => panel(page.raw).getByRole('switch', { name: 'Pie' }).getAttribute('aria-checked')).not.toBe('false');
		} finally {
			await page.close();
		}
	}, 60000);
});
