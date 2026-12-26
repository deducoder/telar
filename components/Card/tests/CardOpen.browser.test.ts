import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const hash = (page: FixturePage) => page.evaluate(() => location.hash);

for (const theme of behaviorThemes) {
	describe(`Card that opens its detail (${theme})`, () => {
		const open = (touch = false) => openFixture('CardOpenFixture', { theme, width: 390, height: 844, touch });

		it('opens its detail from a touch anywhere: its corner, its detail line, its content', async () => {
			const page = await open(true);
			try {
				const card = await page.rect('#first article');
				const detail = await page.rect('#first .t-card-head span');
				const text = await page.rect('#text');
				for (const [x, y] of [[card.left + 8, card.bottom - 12], [detail.left + 40, detail.top + 9], [text.left + 60, text.bottom - 8]]) {
					await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
					await page.raw.touchscreen.tap(x, y);
					await expect.poll(() => hash(page), `${x}, ${y}`).toBe('#mural');
				}
			} finally {
				await page.close();
			}
		});

		it('opens its options without opening the detail, and shows their menu over the next card', async () => {
			const page = await open(true);
			try {
				await page.raw.locator('#first').getByRole('button', { name: 'Opciones' }).tap();
				await page.raw.getByRole('menuitem', { name: 'Archivar' }).waitFor();
				await page.settled();
				expect(await hash(page)).toBe('');
				expect(await page.raw.locator('#first').getByRole('link').count()).toBe(1);
				const menu = await page.rect('#first .t-menu');
				const next = await page.rect('#second article');
				expect(menu.bottom, 'the menu reaches the next card').toBeGreaterThan(next.top + 8);
				// Its options, and the button of the next card under it, stay under the menu
				const over = await page.raw.evaluate(
					({ left, right, top, bottom }) => {
						const out: string[] = [];
						for (let y = top; y < bottom; y += 6) for (let x = left; x < right; x += 6) if (!document.elementFromPoint(x, y)?.closest('#first .t-menu')) out.push(`${x},${y}`);
						return out;
					},
					{ left: menu.left + 20, right: menu.right - 20, top: next.top, bottom: menu.bottom - 20 }
				);
				expect(over).toEqual([]);
				await page.raw.getByRole('menuitem', { name: 'Archivar' }).tap();
				expect(await hash(page)).toBe('');
			} finally {
				await page.close();
			}
		});

		it('carries no arrow, line or action text', async () => {
			const page = await open();
			try {
				const card = page.raw.locator('#third article');
				expect(await card.getByRole('link').count()).toBe(1);
				expect((await card.innerText()).split(/\n+/).map((line) => line.trim()).filter(Boolean)).toEqual(['Biblioteca', 'Abre a las 9.']);
				expect(await card.locator('svg, img').count()).toBe(0);
				const drawn = await card.evaluate((el) => [el, ...el.querySelectorAll('*')].flatMap((one) => [undefined, '::before', '::after'].map((part) => getComputedStyle(one, part))).filter((style) => style.borderTopWidth !== '0px' || style.borderBottomWidth !== '0px' || style.textDecorationLine !== 'none' || !['none', 'normal', '""'].includes(style.content)).length);
				expect(drawn).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('is one link named by its title for a screen reader', async () => {
			const page = await open();
			try {
				expect(await page.raw.locator('#second').getByRole('link').count()).toBe(1);
				expect(await page.raw.locator('#second article').ariaSnapshot()).toMatch(/^- article:\n  - heading "Taller de cerámica" \[level=4\]:\n    - link "Taller de cerámica":\n(?:      .*\n)?  - text: Sábados, 10:00\n  - button "Opciones"(?:.*\n)+  - paragraph: Quedan 4 lugares\.$/);
			} finally {
				await page.close();
			}
		});

		it('goes from the title to the options and to the next card with Tab, and opens with Enter', async () => {
			const page = await open();
			try {
				const stops: string[] = [];
				for (let at = 0; at < 5; at++) {
					await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
					stops.push(await page.evaluate(() => document.activeElement!.getAttribute('aria-label') ?? document.activeElement!.textContent!));
				}
				expect(stops).toEqual(['Mural del centro', 'Opciones', 'Taller de cerámica', 'Opciones', 'Biblioteca']);
				await page.raw.keyboard.press('Enter');
				await expect.poll(() => hash(page)).toBe('#biblioteca');
			} finally {
				await page.close();
			}
		});
	});
}
