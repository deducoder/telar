import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const WAYS = ['alone', 'wrapped', 'iconButton', 'deep', 'button', 'menu', 'menuInside'];
/** The ones whose button is an icon, which looks 40. */
const ICONS = WAYS.filter((way) => way !== 'button');
/** The button of the options of a card, and not the ones of its menu. */
const trigger = (way: string) => `#${way} .t-card-head :is(.t-iconbtn,.t-btn)`;

for (const theme of behaviorThemes) {
	describe(`the options of Card (${theme})`, () => {
		const open = (href?: string) => openFixture('CardOptionsFixture', { theme, width: 390, height: 1100, touch: true, props: { href } });
		const hash = (page: FixturePage) => page.evaluate(() => location.hash);
		const touched = (page: FixturePage) => page.evaluate(() => document.querySelector<HTMLElement>('.telar')!.dataset.touched);

		it('act without opening the detail, alone or inside a box, an IconButton, a Button or a Menu', async () => {
			const page = await open('#taller');
			try {
				for (const way of ['alone', 'wrapped', 'iconButton', 'deep', 'button']) {
					const box = await page.rect(trigger(way));
					await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
					await expect.poll(() => touched(page), way).toMatch(new RegExp(`${way}$`));
					expect(await hash(page), way).toBe('');
				}
				for (const way of ['menu', 'menuInside']) {
					const box = await page.rect(trigger(way));
					await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
					await page.raw.locator(`#${way}`).getByRole('menuitem', { name: 'Archivar' }).tap();
					await expect.poll(() => touched(page), way).toMatch(new RegExp(`${way}$`));
					expect(await hash(page), way).toBe('');
				}
			} finally {
				await page.close();
			}
		});

		for (const [name, href] of [['opens its detail', '#taller'], ['is only read', undefined]] as const) {
			it(`look 40 and take a touch within 44 in a card that ${name}`, async () => {
				const page = await open(href);
				try {
					for (const way of ICONS) {
						const box = await page.rect(trigger(way));
						expect([box.width, box.height], way).toEqual([40, 40]);
						const [x, y] = [box.left + box.width / 2, box.top + box.height / 2];
						const hit = await page.raw.evaluate(
							({ selector, points }) => points.map(([x, y]) => document.elementFromPoint(x, y)?.closest(selector) != null),
							{ selector: trigger(way), points: [[x, box.top - 1.8], [x, box.bottom + 1.8], [box.left - 1.8, y], [box.right + 1.8, y]] }
						);
						expect(hit, way).toEqual([true, true, true, true]);
					}
				} finally {
					await page.close();
				}
			});
		}

		it('open their menu over the next card, also from inside a box', async () => {
			const page = await open('#taller');
			try {
				const box = await page.rect(trigger('menu'));
				await page.raw.touchscreen.tap(box.left + box.width / 2, box.top + box.height / 2);
				await page.raw.locator('#menu').getByRole('menuitem', { name: 'Archivar' }).waitFor();
				await page.settled();
				const menu = await page.rect('#menu .t-menu');
				const next = await page.rect('#menuInside article');
				expect(menu.bottom, 'the menu reaches the next card').toBeGreaterThan(next.top + 8);
				const under = await page.raw.evaluate(({ left, right, top, bottom }) => {
					const out: string[] = [];
					for (let y = top; y < bottom; y += 6) for (let x = left; x < right; x += 6) if (!document.elementFromPoint(x, y)?.closest('#menu .t-menu')) out.push(`${x},${y}`);
					return out;
				}, { left: menu.left + 20, right: menu.right - 20, top: next.top, bottom: menu.bottom - 20 });
				expect(under).toEqual([]);
			} finally {
				await page.close();
			}
		});
	});
}
