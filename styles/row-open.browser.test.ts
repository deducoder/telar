import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const opened = (page: Page) => page.evaluate<string[]>(`window.__opened`);
const still = (page: Page) => page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
// The options of the open menu whose left, middle or right is under something that is not them
const covered = (page: Page) =>
	page.raw.getByRole('menuitem').evaluateAll((items) =>
		items.flatMap((item) => {
			const box = item.getBoundingClientRect();
			return [0.05, 0.5, 0.95].filter((side) => !item.contains(document.elementFromPoint(box.left + box.width * side, box.top + box.height / 2))).map((side) => `${item.textContent?.trim()} at ${side}`);
		}),
	);

for (const theme of behaviorThemes) {
	describe(`a row that opens its item (${theme})`, () => {
		it('opens from any point of the row that is not its menu, edges included', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640, touch: true });
			try {
				const row = await page.rect('[data-name="Elemento uno"]');
				const menu = await page.rect('[data-name="Elemento uno"] .t-iconbtn');
				const middle = row.top + row.height / 2;
				for (const x of [row.left + 3, row.left + 40, menu.left - 6]) await page.raw.touchscreen.tap(x, middle);
				await page.raw.touchscreen.tap(row.left + 120, row.top + 3);
				expect(await opened(page)).toEqual(['Elemento uno', 'Elemento uno', 'Elemento uno', 'Elemento uno']);
			} finally {
				await page.close();
			}
		});

		it('opens only what its menu button does when it is tapped, and never the item', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640, touch: true });
			try {
				await page.raw.getByRole('button', { name: 'Opciones de Elemento dos' }).tap();
				expect(await page.evaluate<string[]>(`window.__menu`)).toEqual(['Elemento dos']);
				expect(await opened(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});

		it('opens the item from a thumbnail or a price in the row, which are not buttons', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640, touch: true });
			try {
				for (const part of ['thumb', 'price']) {
					const box = await page.rect(`[data-name="Elemento uno"] [data-part="${part}"]`);
					await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
				}
				expect(await opened(page)).toEqual(['Elemento uno', 'Elemento uno']);
				expect(await page.evaluate<string[]>(`window.__menu`)).toEqual([]);
			} finally {
				await page.close();
			}
		});

		it('names the row open button by the item, keeps the menu button at 44 and aligns it to the end', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640 });
			try {
				const row = await page.rect('[data-name="Elemento uno"]');
				const menu = await page.rect('[data-name="Elemento uno"] .t-iconbtn');
				expect([Math.round(menu.width), Math.round(menu.height)]).toEqual([44, 44]);
				expect(Math.round(row.right - menu.right)).toBe(16);
				const open = await page.rect('[data-name="Elemento uno"] .t-row-open');
				expect(open.right).toBeLessThanOrEqual(menu.left);
				expect(await page.raw.getByRole('button', { name: 'Elemento uno Detalle breve' }).count()).toBe(1);
			} finally {
				await page.close();
			}
		});

		it('is hovered and pressed as a row that links, over its whole box', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640 });
			try {
				const fill = async () => (await page.style('[data-name="Elemento uno"]', ['backgroundColor'])).backgroundColor;
				const rest = await fill();
				const row = await page.rect('[data-name="Elemento uno"]');
				await page.raw.mouse.move(row.left + 4, row.top + row.height / 2);
				await page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
				const hover = await fill();
				expect(hover).not.toBe(rest);
				await page.raw.mouse.down();
				await page.raw.waitForFunction(() => document.getAnimations().every((one) => one.playState !== 'running'));
				const pressed = await fill();
				expect(pressed).not.toBe(hover);
				await page.raw.mouse.up();
			} finally {
				await page.close();
			}
		});

		it('shows the focus of its button as a 1.5 line inside the whole row', async () => {
			const page = await openFixture('RowOpenFixture', { theme, width: 360, height: 640 });
			try {
				await page.raw.keyboard.press('Tab');
				expect((await page.style('[data-name="Elemento uno"]', ['boxShadow'])).boxShadow).toMatch(/inset/);
				expect((await page.style('[data-name="Elemento uno"] .t-row-open', ['outlineStyle'])).outlineStyle).toBe('none');
			} finally {
				await page.close();
			}
		});

		it('keeps the whole open menu above the rows that follow it', async () => {
			const page = await openFixture('RowMenuFixture', { theme, width: 1100, height: 700 });
			try {
				await page.raw.getByRole('button', { name: 'Opciones de Elemento uno' }).click();
				await still(page);
				expect(await covered(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});

		it('chooses the option from any point of it, and neither opens a row nor another menu', async () => {
			const page = await openFixture('RowMenuFixture', { theme, width: 1100, height: 700 });
			try {
				const trigger = page.raw.getByRole('button', { name: 'Opciones de Elemento uno' });
				const wanted: string[] = [];
				for (const option of ['Compartir', 'Duplicar', 'Mover', 'Borrar'])
					for (const side of [0.05, 0.5, 0.95]) {
						await trigger.click();
						await still(page);
						const box = (await page.raw.getByRole('menuitem', { name: option }).boundingBox())!;
						await page.raw.mouse.click(box.x + box.width * side, box.y + box.height / 2);
						await still(page);
						wanted.push(`Elemento uno: ${option}`);
						expect(await page.evaluate<string[]>(`window.__chosen`)).toEqual(wanted);
					}
				expect(await opened(page)).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
}
