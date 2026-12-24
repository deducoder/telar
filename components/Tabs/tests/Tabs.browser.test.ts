import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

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
