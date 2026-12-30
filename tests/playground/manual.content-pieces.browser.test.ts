import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const open = (name: string, width = 1280) => openManual(`components/${name}`, { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, id: string, name: string) => box(page, id).getByRole('switch', { name }).click();
const code = (page: FixturePage, id: string) => box(page, id).locator('pre').first().innerText();

describe('the pages of the content pieces in the manual', () => {
	it('try Badge: its status, only its symbol and with no status', async () => {
		const page = await open('badges');
		try {
			const badge = box(page, 'try-badge').locator('[data-stage] .t-badge');
			await pick(page, 'try-badge', 'Estado', 'Falló');
			expect(await badge.getAttribute('class')).toContain('t-badge--danger');
			await turn(page, 'try-badge', 'Solo el símbolo');
			expect(await badge.getAttribute('aria-label')).toBe('Falló');
			await expect.poll(() => code(page, 'try-badge')).toMatch(/status="failed"\s+\d*\s*label="Falló"\s+\d*\s*compact/);
			await pick(page, 'try-badge', 'Estado', 'Sin estado');
			expect((await badge.innerText()).trim()).toBe('Nuevo');
			await pick(page, 'try-badge', 'Tono', 'Acento');
			expect(await badge.getAttribute('class')).toContain('t-badge--accent');
			await expect.poll(() => code(page, 'try-badge')).not.toContain('compact');
		} finally {
			await page.close();
		}
	}, 60000);
});
