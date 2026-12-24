import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844 } as const;

describe('Tabs, as a screen reader finds them', () => {
	it('are a list of tabs with its name, the chosen one said, and each content named by its tab', async () => {
		const page = await openFixture('TabsFixture', { ...phone, reducedMotion: true });
		try {
			const list = page.raw.getByRole('tablist', { name: 'Detalle del proyecto' });
			expect(await list.getByRole('tab').allTextContents()).toEqual(['Resumen', 'Archivos', 'Notas']);
			expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
			expect(await page.raw.getByRole('tabpanel', { name: 'Resumen' }).textContent()).toContain('Lo principal');
			await list.getByRole('tab', { name: 'Archivos' }).click();
			await page.raw.getByRole('tabpanel', { name: 'Archivos' }).waitFor();
			expect(await list.getByRole('tab', { selected: true }).textContent()).toBe('Archivos');
			expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});

describe('Tabs with the keyboard', () => {
	const focused = (page: FixturePage) => page.raw.evaluate(() => document.activeElement!.textContent!.trim());
	const chosen = (page: FixturePage) => page.raw.getByRole('tab', { selected: true }).textContent();
	const seen = async (page: FixturePage, name: string) => {
		await page.raw.getByRole('tabpanel', { name }).waitFor();
		expect(await page.raw.getByRole('tabpanel').count()).toBe(1);
	};
	const open = (props: Record<string, string> = {}) => openFixture('TabsFixture', { ...phone, reducedMotion: true, props });

	it('go from one to the next with the arrows, around the ends, and to the ends with Home and End, showing the content of each', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('Resumen');
			for (const [key, name] of [
				['ArrowRight', 'Archivos'],
				['ArrowRight', 'Notas'],
				['ArrowRight', 'Resumen'],
				['ArrowLeft', 'Notas'],
				['ArrowLeft', 'Archivos'],
				['Home', 'Resumen'],
				['End', 'Notas']
			]) {
				await page.raw.keyboard.press(key);
				expect(await focused(page), key).toBe(name);
				expect(await chosen(page), key).toBe(name);
				await seen(page, name);
			}
			expect(await page.raw.textContent('#said')).toBe('1202102');
		} finally {
			await page.close();
		}
	});

	it('leave the up and down arrows, and the arrows with another key held, to the page', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			for (const key of ['ArrowDown', 'ArrowUp', 'Control+ArrowRight', 'Shift+ArrowRight']) {
				await page.raw.keyboard.press(key);
				expect(await chosen(page), key).toBe('Resumen');
			}
		} finally {
			await page.close();
		}
	});

	it('are one stop: from the chosen tab, Tab goes to its content, or to what can be focused in it', async () => {
		const page = await open();
		try {
			await page.raw.keyboard.press('Tab');
			await page.raw.keyboard.press('Tab');
			expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('role'))).toBe('tabpanel');
			await page.raw.keyboard.press('Shift+Tab');
			expect(await focused(page)).toBe('Resumen');
			await page.raw.keyboard.press('ArrowRight');
			await seen(page, 'Archivos');
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('plano');
		} finally {
			await page.close();
		}
	});
});
