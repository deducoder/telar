import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`the menu of the options of Card (${theme})`, () => {
		const open = (props: Record<string, string> = {}) => openFixture('CardStackFixture', { theme, width: 390, height: 900, props });

		const options = (page: FixturePage) => page.raw.locator('#first').getByRole('button', { name: 'Opciones' });
		/** The options of the menu a touch finds at their top, middle and bottom edge. */
		const reached = (page: FixturePage, card = '#first') =>
			page.raw.evaluate((card) =>
				[...document.querySelectorAll(`${card} [role="menuitem"]`)]
					.filter((item) => {
						const { left, width, top, bottom } = item.getBoundingClientRect();
						return [top + 2, (top + bottom) / 2, bottom - 2].every((y) => item.contains(document.elementFromPoint(left + width / 2, y)));
					})
					.map((item) => item.textContent!.trim()),
				card
			);
		const ALL = ['Editar', 'Duplicar', 'Compartir', 'Pausar', 'Mover', 'Archivar'];

		for (const count of ['4', '6']) {
			it(`shows its menu of ${count} options whole, over what follows it`, async () => {
				const page = await open({ options: count });
				try {
					await options(page).click();
					await page.settled();
					const [card, menu] = [await page.rect('#first article'), await page.rect('#first .t-menu')];
					expect(menu.bottom).toBeGreaterThan(card.bottom);
					expect(await reached(page)).toEqual(ALL.slice(0, Number(count)));
					// Its bottom outline too, past the edge of the card
					expect(await page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.t-menu') != null, { x: menu.left + menu.width / 2, y: menu.bottom - 0.5 })).toBe(true);
				} finally {
					await page.close();
				}
			});
		}

		it('does not scroll inside when the keyboard reaches the last option, which is in view', async () => {
			const page = await open();
			try {
				await options(page).click();
				await page.settled();
				const head = await page.rect('#first .t-card-head');
				await page.raw.keyboard.press('End');
				await page.settled();
				expect(await page.raw.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Archivar');
				expect(await page.raw.evaluate(() => [...document.querySelectorAll('#first article, #first article *')].filter((one) => one.scrollTop > 0).length)).toBe(0);
				expect((await page.rect('#first .t-card-head')).top).toBe(head.top);
				expect(await reached(page)).toContain('Archivar');
			} finally {
				await page.close();
			}
		});

		it('fades its menu whole while it closes', async () => {
			const page = await open();
			try {
				await options(page).click();
				await page.settled();
				// The closing is held half way, so the test and not the machine says which frame is looked at
				await page.evaluate(() => {
					const wrap = document.querySelector<HTMLElement>('#first .t-menu-wrap')!;
					wrap.addEventListener('transitionrun', (event) => {
						if (event.target !== wrap || event.propertyName !== 'opacity') return;
						const [fade] = wrap.getAnimations().filter((one) => (one as CSSTransition).transitionProperty === 'opacity');
						for (const one of wrap.getAnimations()) {
							one.pause();
							one.currentTime = Number(fade.effect!.getComputedTiming().duration) / 2;
						}
						wrap.dataset.held = '';
					});
				});
				await page.raw.keyboard.press('Escape');
				await page.raw.locator('#first .t-menu-wrap[data-held]').waitFor();
				// Inert while it closes, so nothing would be found under a touch: what is drawn is what is asked for here
				await page.evaluate(() => document.querySelector('#first .t-menu-wrap')!.removeAttribute('inert'));
				const opacity = Number((await page.style('#first .t-menu-wrap', ['opacity'])).opacity);
				expect(opacity > 0 && opacity < 1, `half way, at ${opacity}`).toBe(true);
				expect(await reached(page)).toEqual(ALL);
			} finally {
				await page.close();
			}
		});

		it('opens the menu of a card that opens its detail, whole and without going there', async () => {
			const page = await open({ href: '#taller' });
			try {
				await options(page).click();
				await page.settled();
				expect(await page.evaluate(() => location.hash)).toBe('');
				expect(await reached(page)).toEqual(ALL);
			} finally {
				await page.close();
			}
		});

		it('keeps whole the rings of focus of its options and of a card that opens its detail', async () => {
			const tab = async (page: FixturePage) => page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
			const dot = async (page: FixturePage, x: number, y: number) => (await page.raw.screenshot({ clip: { x: x - 0.5, y: y - 0.5, width: 1, height: 1 } })).toString('base64');
			for (const href of [undefined, '#taller']) {
				const page = await open(href ? { href } : {});
				try {
					const [card, button] = [await page.rect('.t-card'), await page.rect('.t-card-head button')];
					// On the line of the ring, 2.5 out: the four sides of the button, or the left of the card
					const points = href
						? [[card.left - 2.5, card.top + card.height / 2]]
						: [[button.left + button.width / 2, button.top - 2.5], [button.right + 2.5, button.top + button.height / 2], [button.left + button.width / 2, button.bottom + 2.5], [button.left - 2.5, button.top + button.height / 2]];
					const before = [];
					for (const [x, y] of points) before.push(await dot(page, x, y));
					await tab(page);
					await page.settled();
					for (const [at, [x, y]] of points.entries()) expect(await dot(page, x, y), `${href ?? 'button'} side ${at}`).not.toBe(before[at]);
				} finally {
					await page.close();
				}
			}
		});

		// Right under it, at the gap of a list of cards: a card that is read, and one that opens its detail, whose options sit over its link
		for (const next of [undefined, '#taller']) {
			it(`draws its menu over the card right under it, ${next ? 'one that opens its detail' : 'its options button too'}`, async () => {
				const page = await open(next ? { next } : {});
				try {
					const [first, second] = [await page.rect('#first article'), await page.rect('#next article')];
					expect(second.top - first.bottom).toBe(12);
					await page.raw.locator('#first').getByRole('button', { name: 'Opciones' }).click();
					await page.settled();
					const [menu, button] = [await page.rect('#first .t-menu'), await page.rect('#next .t-card-head button')];
					expect(menu.bottom).toBeGreaterThan(second.top + 40);
					expect(await reached(page, '#first')).toEqual(ALL);
					// Where the menu and the button of the next card meet, the menu is what a touch finds
					const found = await page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('#first .t-menu') != null, { x: button.left + button.width / 2, y: button.top + button.height / 2 });
					expect(found).toBe(true);
				} finally {
					await page.close();
				}
			});
		}
	});
}
