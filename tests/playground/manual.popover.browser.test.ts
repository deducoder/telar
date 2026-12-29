import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { openPieceOf } from './drawn';

afterAll(closeHarness);

const TRY = '[data-demo="try-popover"]';
const BUTTON = `${TRY} button[aria-haspopup="dialog"]`;
const OPEN = `${TRY} .t-popover-wrap:not(.is-closed)`;

describe('the page of Popover in the manual', () => {
	it.each([1280, 390])('is tried in the middle of a box that keeps its height, whatever is chosen, at %i', async (width) => {
		const page = await openManual('components/popover', { width, height: 900 });
		try {
			const demo = page.raw.locator(TRY);
			const box = () => demo.locator('[data-stage]').first().evaluate((stage) => {
				const [all, button] = [stage.getBoundingClientRect(), stage.querySelector('button')!.getBoundingClientRect()];
				return { height: all.height, off: Math.abs((button.left + button.right - all.left - all.right) / 2), down: Math.abs((button.top + button.bottom - all.top - all.bottom) / 2) };
			});
			const first = await box();
			expect(first.off).toBeLessThanOrEqual(1);
			expect(first.down).toBeLessThanOrEqual(1);
			await demo.getByRole('combobox', { name: 'Adentro' }).selectOption({ label: 'Campo' });
			await demo.getByRole('switch', { name: 'Cabecera' }).click();
			await demo.getByRole('switch', { name: 'Pie' }).click();
			await page.raw.click(BUTTON);
			await page.raw.waitForSelector(OPEN);
			await page.settled();
			expect((await box()).height).toBe(first.height);
			expect(await page.raw.locator(`${OPEN} h3`).textContent()).toBe('Cambiar nombre');
			await page.raw.click(`${OPEN} .t-popover-foot button`);
			await expect.poll(() => page.raw.locator(OPEN).count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('changes its place, and stays open when that is chosen, with its code', async () => {
		const page = await openManual('components/popover', { width: 1280, height: 900 });
		try {
			const demo = page.raw.locator(TRY);
			await demo.getByRole('combobox', { name: 'Lado' }).selectOption({ label: 'Arriba' });
			await demo.getByRole('combobox', { name: 'Alineada' }).selectOption({ label: 'Al inicio' });
			await demo.getByRole('switch', { name: 'Sigue abierta' }).click();
			await demo.getByRole('switch', { name: 'Sigue al desplazar' }).click();
			await page.raw.click(BUTTON);
			await page.raw.waitForSelector(OPEN);
			await page.settled();
			const [button, box] = [(await page.raw.locator(BUTTON).boundingBox())!, (await page.raw.locator(`${OPEN} .t-popover`).boundingBox())!];
			expect(button.y - box.y - box.height).toBeCloseTo(8, 0);
			expect(box.x).toBeCloseTo(button.x, 0);
			await page.raw.keyboard.press('Escape');
			expect(await page.raw.locator(OPEN).count()).toBe(1);
			await expect.poll(() => demo.locator('pre').first().innerText()).toMatch(/side="top"[\s\d]+align="start"[\s\d]+keepOnScroll[\s\d]+beforeclose=\{\(\) => false\}/);
			// Only what is chosen is written, not how the example chooses it
			expect(await demo.locator('pre').first().innerText()).not.toMatch(/#if|inside|undefined/);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(['information', 'settings-of-a-row', 'breakdown', 'a-field'])('draws %s open and whole in its box', async (id) => {
		for (const width of [1280, 390]) {
			const page = await openManual('components/popover', { width, height: 900 });
			try {
				const { frame } = await openPieceOf(page.raw, id);
				const whole = await frame.locator('.t-popover-wrap:not(.is-closed) .t-popover').evaluate((one) => {
					const { top, bottom, left, right } = one.getBoundingClientRect();
					return top >= 8 && innerHeight - bottom >= 16 && left >= 16 - 0.5 && innerWidth - right >= 16 - 0.5;
				});
				expect(whole, `${width}`).toBe(true);
			} finally {
				await page.close();
			}
		}
	}, 60000);

	it.each([1280, 390, 320])('compares it closed and open in one table, without coming out of its cell at %i', async (width) => {
		const page = await openManual('components/popover', { width, height: 900 });
		try {
			const table = page.raw.locator('[data-state-table]');
			expect(await table.locator('tbody th').allTextContents()).toEqual(['Cerrada', 'Abierta']);
			const cells = await table.locator('td:has(.is-on)').evaluateAll((all) => all.map((cell) => {
				const [box, one, button, arrow] = [cell, ...['.t-popover', 'button', '.t-popover-wrap > .t-arrow'].map((name) => cell.querySelector(name)!)].map((each) => each.getBoundingClientRect());
				return { inside: one.left >= box.left - 0.5 && one.right <= box.right + 0.5 && one.bottom <= box.bottom + 0.5, points: Math.abs(button.left + button.right - arrow.left - arrow.right) / 2 };
			}));
			expect(cells).toHaveLength(2);
			for (const { inside, points } of cells) {
				expect(inside).toBe(true);
				expect(points).toBeLessThanOrEqual(1);
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('lists its sections with no title of the boxes it draws', async () => {
		const page = await openManual('components/popover', { width: 1280, height: 900 });
		try {
			expect(await page.raw.locator('.t-toc:not(.t-toc--compact) a').allTextContents().then((all) => all.map((one) => one.trim()))).toEqual(['Try it', 'Examples', 'Information', 'Settings of a row', 'Breakdown of a value', 'A field that is saved', 'States', 'Props', 'Which one', 'Rules']);
		} finally {
			await page.close();
		}
	}, 60000);

	it('says when to use the pieces next to it', async () => {
		const page = await openManual('components/popover', { width: 1280, height: 900 });
		try {
			const text = await page.raw.locator('main').innerText();
			for (const piece of ['Tooltip', 'Menu', 'Dialog', 'Sheet']) expect(text).toMatch(new RegExp(`\\t${piece}\\b`));
		} finally {
			await page.close();
		}
	}, 60000);
});
