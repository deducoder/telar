import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const open = (name: string, width = 1280) => openManual(`components/${name}`, { width, height: 900, touch: width < 720, reducedMotion: true });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });
const code = (page: FixturePage, id: string) => box(page, id).locator('pre').first().innerText();

describe('the examples to try of the pieces to move around', () => {
	it('gives Breadcrumbs the levels that are chosen, in the route and in its code', async () => {
		const page = await open('breadcrumbs');
		try {
			const route = box(page, 'try-breadcrumbs').locator('[data-stage] .t-crumbs li');
			await route.first().waitFor();
			expect(await route.count()).toBe(3);
			await pick(page, 'try-breadcrumbs', 'Niveles', 'Seis');
			await expect.poll(() => route.count()).toBe(4);
			await expect.poll(() => code(page, 'try-breadcrumbs')).toContain("label: 'Jalisco'");
			expect(await code(page, 'try-breadcrumbs')).toContain('<Breadcrumbs');
		} finally {
			await page.close();
		}
	}, 60000);
});
