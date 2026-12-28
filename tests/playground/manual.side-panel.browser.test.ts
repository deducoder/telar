import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Side panel in the manual', () => {
	for (const width of [390, 834, 1024, 1280]) {
		it(`lets a person open a detail at ${width}, read it, change it for another and close it`, async () => {
			const page = await openManual('components/side-panel', { width, height: 800 });
			page.raw.setDefaultTimeout(5000);
			try {
				const demo = page.raw.locator('[data-demo="side-panel"] [data-stage]');
				const panel = (name: string) => demo.getByRole('complementary', { name: `Detalle de ${name}`, exact: true });
				await demo.getByRole('button', { name: 'Elemento uno' }).click();
				await panel('Elemento uno').waitFor();
				const narrow = !(await demo.getByRole('button', { name: 'Elemento dos' }).isVisible());
				if (!narrow) {
					await demo.getByRole('button', { name: 'Elemento dos' }).click();
					await panel('Elemento dos').waitFor();
				}
				const open = panel(narrow ? 'Elemento uno' : 'Elemento dos');
				expect(await demo.getByRole('complementary').count()).toBe(1);
				const [box, stage, accept] = [(await open.boundingBox())!, (await demo.boundingBox())!, (await open.getByRole('button', { name: 'Aceptar' }).boundingBox())!];
				expect(box.x >= stage.x && box.x + box.width <= stage.x + stage.width && accept.y + accept.height <= box.y + box.height).toBe(true);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
				expect(await demo.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
				await open.getByRole('button', { name: 'Cerrar' }).click();
				await open.waitFor({ state: 'detached' });
				await expect.poll(() => page.raw.evaluate(() => document.activeElement!.textContent)).toContain(narrow ? 'Elemento uno' : 'Elemento dos');
			} finally {
				await page.close();
			}
		}, 60000);
	}

	it('keeps the title and the decisions in sight while the content scrolls', async () => {
		const page = await openManual('components/side-panel', { width: 1280, height: 800 });
		page.raw.setDefaultTimeout(5000);
		try {
			await page.raw.locator('[data-demo="side-panel"]').getByRole('button', { name: 'Elemento uno' }).click();
			const still = () => Promise.all(['.t-sidepanel-head h2', '.t-sidepanel-foot'].map((one) => page.rect(one)));
			const before = await still();
			await page.raw.addStyleTag({ content: '.t-sidepanel dl{padding-bottom:600px}' });
			await page.raw.locator('.t-sidepanel-body').evaluate((body) => (body.scrollTop = 200));
			expect(await page.raw.locator('.t-sidepanel-body').evaluate((body) => body.scrollTop)).toBe(200);
			expect(await still()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('says what to use in each size of window', async () => {
		const page = await openManual('components/side-panel', { width: 1280, height: 800 });
		try {
			const uses = await page.raw.locator('[data-which] tbody tr td:nth-child(2)').allTextContents();
			expect(uses).toEqual(['Side panel', 'Dialog', 'Sheet', 'Dialog', 'Sheet', 'Dialog', 'Dialog']);
		} finally {
			await page.close();
		}
	});
});
