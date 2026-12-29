import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/action-bar', { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, name: string, value: string) => box(page, 'try-action-bar').getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, name: string) => box(page, 'try-action-bar').getByRole('switch', { name }).click();
const code = (page: FixturePage) => box(page, 'try-action-bar').locator('pre').first().innerText();
const bar = (page: FixturePage, id: string) => box(page, id).getByRole('group', { name: 'Con lo elegido' });
const names = (page: FixturePage, id: string) => bar(page, id).locator('.t-chosenbar-name').allInnerTexts();
const height = (page: FixturePage, id: string) => box(page, id).locator('.t-chosenbar-body').evaluate((one) => one.getBoundingClientRect().height);

describe('the page of ActionBar in the manual', () => {
	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open(1280);
		try {
			expect(await names(page, 'try-action-bar')).toEqual(['Exportar', 'Archivar', 'Eliminar']);
			await pick(page, 'Acciones', 'Cinco, con «Más»');
			await turn(page, 'Una apagada');
			expect(await names(page, 'try-action-bar')).toEqual(['Exportar', 'Archivar', 'Más']);
			expect(await bar(page, 'try-action-bar').getByRole('button', { name: 'Archivar' }).isDisabled()).toBe(true);
			await expect.poll(() => code(page)).toContain('moreLabel="Más"');
			const said = await code(page);
			for (const one of ['label="Con lo elegido"', 'open={chosen.length > 0}', '{actions}', 'scroller={box}', 'disabled: true']) expect(said).toContain(one);
			expect(said).not.toMatch(/\{#if|\blist\b/);
			await turn(page, 'Sin nada elegido');
			await expect.poll(() => bar(page, 'try-action-bar').count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('gets smaller as its photos go down and comes back, inside its box, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const go = (y: number) => box(page, 'try-action-bar').locator('div:has(> h3)').evaluate((one, y) => one.scrollTo(0, y), y);
			await go(200);
			await expect.poll(() => height(page, 'try-action-bar')).toBe(52);
			await go(100);
			await expect.poll(() => height(page, 'try-action-bar')).toBe(64);
			const inside = await box(page, 'try-action-bar').evaluate((one) => {
				const [stage, drawn] = ['[data-stage]', '.t-chosenbar-body'].map((of) => one.querySelector(of)!.getBoundingClientRect());
				return drawn.left >= stage.left && drawn.right <= stage.right && drawn.bottom <= stage.bottom;
			});
			expect(inside).toBe(true);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
		} finally {
			await page.close();
		}
	}, 60000);

	it('takes the place of the tabs in its example, and gives it back', async () => {
		const page = await open(390);
		try {
			const id = 'in-a-screen-with-tabs';
			const tabs = box(page, id).getByRole('navigation', { name: 'Principal' });
			expect(await tabs.count()).toBe(1);
			await box(page, id).getByRole('checkbox', { name: 'Recibo de luz' }).click();
			await expect.poll(() => tabs.count()).toBe(0);
			await bar(page, id).getByRole('button', { name: 'Eliminar' }).click();
			await expect.poll(() => tabs.count()).toBe(1);
			expect(await box(page, id).getByRole('checkbox', { name: 'Recibo de luz' }).count()).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('asks before it deletes, and the focus ends in the list', async () => {
		const page = await open(1280);
		try {
			const id = 'ask-before-deleting';
			await box(page, id).getByRole('checkbox', { name: 'Factura de enero' }).focus();
			await bar(page, id).getByRole('button', { name: 'Eliminar' }).focus();
			await page.raw.keyboard.press('Enter');
			const dialog = page.raw.getByRole('alertdialog', { name: '¿Eliminar 2 documentos?' });
			await dialog.getByRole('button', { name: 'Eliminar' }).click();
			await expect.poll(() => bar(page, id).count()).toBe(0);
			expect(await box(page, id).getByRole('checkbox').count()).toBe(2);
			await expect.poll(() => box(page, id).evaluate((one) => one.contains(document.activeElement) && document.activeElement!.matches('.t-check'))).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('has every state whole in its table, the small one 52 high, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const drawn = await page.raw.locator('[data-state-table] .t-chosenbar-body').evaluateAll((all) =>
				all.map((one) => {
					for (const move of one.parentElement!.getAnimations({ subtree: true })) if (move.timeline === document.timeline) move.finish();
					const { height, left, right } = one.getBoundingClientRect();
					const cell = one.closest('td')!.getBoundingClientRect();
					return { height, seen: getComputedStyle(one).visibility === 'visible' && getComputedStyle(one.parentElement!).opacity === '1', inside: left >= cell.left && right <= cell.right, whole: [...one.querySelectorAll('.t-chosenbar-name')].every((name) => name.scrollWidth <= name.clientWidth) };
				})
			);
			expect(drawn.map(({ height }) => height)).toEqual([64, 52, 64, 64, 64, 64]);
			expect(drawn.every(({ seen, inside, whole }) => seen && inside && whole)).toBe(true);
		} finally {
			await page.close();
		}
	}, 60000);
});
