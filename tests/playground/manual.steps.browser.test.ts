import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

describe('the page of Steps in the manual', () => {
	it('lets a person take the process to its end, stop it and solve it, in vertical, horizontal and compact', async () => {
		const page = await openManual('components/steps', { width: 390, height: 844, touch: true });
		try {
			for (const layout of ['vertical', 'horizontal', 'compact']) {
				const demo = page.raw.locator(`[data-demo="${layout}"] [data-stage]`);
				await demo.locator('.t-steps').waitFor();
				const press = (name: string) => demo.getByRole('button', { name, exact: true }).click();
				const tones = () => demo.locator('.t-step').evaluateAll((steps) => steps.map((step) => step.className.match(/t-step--(\w+)/)![1]));
				const heights: number[] = [];
				const at = async (wanted: string[], when: string) => {
					await expect.poll(tones, `${layout} ${when}`).toEqual(wanted);
					heights.push((await demo.locator(layout === 'compact' ? '.t-steps-box' : '.t-steps').boundingBox())!.height);
				};
				await at(['muted', 'info', 'muted', 'muted'], 'at first');
				for (const [button, tone] of [['Error', 'danger'], ['Aviso', 'warning'], ['Pausa', 'muted']]) {
					await press(button);
					await at(['muted', tone, 'muted', 'muted'], button);
				}
				await press('Resolver');
				await at(['muted', 'info', 'muted', 'muted'], 'solved');
				for (let step = 0; step < 3; step++) await press('Siguiente paso');
				await at(['success', 'success', 'success', 'success'], 'at the end');
				await press('Empezar de nuevo');
				await at(['info', 'muted', 'muted', 'muted'], 'again');
				expect(new Set(heights).size, `${layout}: ${heights}`).toBe(1);
			}
			const one = page.raw.locator('[data-demo="one-step"] [data-stage]');
			await one.getByRole('button', { name: 'Terminar' }).click();
			await expect.poll(() => one.locator('.t-step--success').count()).toBe(1);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says when to use each drawing and what makes the piece grow', async () => {
		const page = await openManual('components/steps', { width: 390, height: 844, touch: true });
		try {
			await page.raw.locator('[data-demo="vertical"] .t-steps').waitFor();
			const text = await page.raw.locator('body').innerText();
			for (const rule of ['En horizontal, nombres cortos. Si son largos, usa vertical', 'Si ocupa dos, la pieza crece', 'Un paso que no aplica no se manda']) expect(text).toContain(rule);
		} finally {
			await page.close();
		}
	}, 60000);
});
