import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Side panel in the manual', () => {
	it.each([[1280, 900], [390, 844]])('is tried open with its controls, which change it and its code, and nothing around it moves, at %s', async (width, height) => {
		const page = await openManual('components/side-panel', { width, height });
		page.raw.setDefaultTimeout(5000);
		try {
			const demo = page.raw.locator('[data-demo="try-side-panel"]');
			const panel = demo.getByRole('complementary', { name: 'Detalle de Silla' });
			const code = () => demo.locator('pre').first().innerText();
			const turn = (name: string) => demo.getByRole('switch', { name }).click();
			const around = async () => [await page.raw.evaluate(() => scrollY), ...Object.values((await demo.locator('[data-stage]').boundingBox())!)];
			// On a phone its code is closed until it is asked for
			if (width < 720) await demo.getByRole('button', { name: 'Ver código' }).click();
			await demo.getByRole('group', { name: 'Opciones de SidePanel' }).evaluate((one) => one.scrollIntoView({ block: 'end' }));
			await panel.evaluate((one) => ((one as unknown as { same: boolean }).same = true));
			const at = await around();
			await demo.getByLabel('Ancho', { exact: true }).selectOption({ label: 'Angosto, 280' });
			await expect.poll(() => panel.evaluate((one: HTMLElement) => one.offsetWidth)).toBe(280);
			await turn('Contenido largo');
			// What does not fit scrolls between its head and its foot
			await expect.poll(() => panel.locator('.t-sidepanel-body').evaluate((body) => body.scrollHeight > body.clientHeight)).toBe(true);
			expect(await panel.evaluate((one) => (one as unknown as { same?: boolean }).same)).toBe(true);
			await demo.getByLabel('Zonas', { exact: true }).selectOption({ label: 'Sin pie' });
			await expect.poll(() => panel.locator('.t-sidepanel-foot').count()).toBe(0);
			await expect.poll(code).toMatch(/<SidePanel[^>]*label="Detalle de Silla"[^>]*width=\{280\}[^>]*bind:open/);
			expect(await code()).toContain('Tiene dos notas y un archivo.');
			expect(await code()).not.toMatch(/snippet footer|zones|\blong\b|\{#if/);
			expect(await around()).toEqual(at);
			// The page is still in use: Escape does not close it, and its button does and gives the focus back
			await panel.getByRole('button', { name: 'Cerrar' }).focus();
			await page.raw.keyboard.press('Escape');
			expect(await panel.count()).toBe(1);
			await page.raw.keyboard.press('Enter');
			await panel.waitFor({ state: 'detached' });
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.textContent)).toContain('Silla');
			expect(await around()).toEqual(at);
		} finally {
			await page.close();
		}
	}, 60000);

	it('asks over the panel, which stays as it was, before what cannot be undone', async () => {
		const page = await openManual('components/side-panel', { width: 1280, height: 900 });
		page.raw.setDefaultTimeout(5000);
		try {
			const demo = page.raw.locator('[data-demo="ask-over-the-panel"]');
			const panel = demo.getByRole('complementary', { name: 'Detalle de Solicitud uno' });
			const question = page.raw.getByRole('alertdialog', { name: '¿Rechazar esta solicitud?' });
			await panel.getByRole('button', { name: 'Rechazar' }).click();
			await question.getByRole('button', { name: 'Cancelar' }).click();
			await question.waitFor({ state: 'detached' });
			expect(await panel.count()).toBe(1);
			await panel.getByRole('button', { name: 'Rechazar' }).click();
			await question.getByRole('button', { name: 'Rechazar' }).click();
			await panel.waitFor({ state: 'detached' });
			await demo.getByText('Rechazada').waitFor();
		} finally {
			await page.close();
		}
	}, 60000);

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
			const still = () => Promise.all(['.t-sidepanel-head h2', '.t-sidepanel-foot'].map((one) => page.rect(`[data-demo="side-panel"] ${one}`)));
			const before = await still();
			await page.raw.addStyleTag({ content: '.t-sidepanel dl{padding-bottom:600px}' });
			await page.raw.locator('[data-demo="side-panel"] .t-sidepanel-body').evaluate((body) => (body.scrollTop = 200));
			expect(await page.raw.locator('[data-demo="side-panel"] .t-sidepanel-body').evaluate((body) => body.scrollTop)).toBe(200);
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
