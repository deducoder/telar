import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

for (const theme of behaviorThemes) {
	describe(`Card of a fixed height (${theme})`, () => {
		const open = (props: Record<string, string> = {}) => openFixture('CardCutFixture', { theme, width: 390, height: 900, props });
		/** Whether the block that does not fit is what a touch finds at a point of the card, from its left and from its bottom edge. */
		const block = (page: FixturePage, x: number, y: number) =>
			page.raw.evaluate(({ x, y }) => {
				const card = document.querySelector('#full article')!.getBoundingClientRect();
				return document.elementFromPoint(card.left + x, card.bottom + y)?.id === 'bleed';
			}, { x, y });
		/** The color drawn at a point of the card, from its left and from its bottom edge. A round corner is read from what is drawn: WebKit finds under a touch what a round corner cuts. */
		const drawn = async (page: FixturePage, x: number, y: number) => {
			const card = await page.rect('#full article');
			return (await page.raw.screenshot({ clip: { x: card.left + x, y: card.bottom + y, width: 1, height: 1 } })).toString('base64');
		};

		it('cuts what does not fit at its edge, with round corners, with its menu closed and open', async () => {
			const page = await open();
			try {
				const card = await page.rect('#full article');
				expect(card.height).toBe(252);
				for (const state of ['closed', 'open']) {
					if (state === 'open') {
						await page.raw.locator('#full').getByRole('button', { name: 'Opciones' }).click();
						await page.settled();
					}
					expect(await block(page, 40, -2), `${state}: reaches the edge`).toBe(true);
					expect(await block(page, 40, 2), `${state}: ends at the edge`).toBe(false);
					const [outside, corner, inside] = [await drawn(page, -3, -3), await drawn(page, 3, -3), await drawn(page, 40, -3)];
					expect(inside, `${state}: the block is drawn at the bottom`).not.toBe(outside);
					expect(corner, `${state}: the corner stays round`).toBe(outside);
					// Closed only: the shadow of the open menu falls on the right corner
					if (state === 'closed') expect(await drawn(page, card.width - 3, -3), 'the other corner too').toBe(await drawn(page, card.width + 3, -3));
				}
			} finally {
				await page.close();
			}
		});

		const options = (page: FixturePage['raw'] | FixturePage) => ('raw' in page ? page.raw.locator('#full') : page.locator('.t-card')).getByRole('button', { name: 'Opciones' });
		/** The options of the menu a touch finds at their top, middle and bottom edge. */
		const reached = (page: FixturePage, card = '#full') =>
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
					const [card, menu] = [await page.rect('#full article'), await page.rect('#full .t-menu')];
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
				const head = await page.rect('#full .t-card-head');
				await page.raw.keyboard.press('End');
				await page.settled();
				expect(await page.raw.evaluate(() => document.activeElement?.textContent?.trim())).toBe('Archivar');
				expect(await page.raw.evaluate(() => [...document.querySelectorAll('#full article, #full article *')].filter((one) => one.scrollTop > 0).length)).toBe(0);
				expect((await page.rect('#full .t-card-head')).top).toBe(head.top);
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
					const wrap = document.querySelector<HTMLElement>('#full .t-menu-wrap')!;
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
				await page.raw.locator('#full .t-menu-wrap[data-held]').waitFor();
				// Inert while it closes, so nothing would be found under a touch: what is drawn is what is asked for here
				await page.evaluate(() => document.querySelector('#full .t-menu-wrap')!.removeAttribute('inert'));
				const opacity = Number((await page.style('#full .t-menu-wrap', ['opacity'])).opacity);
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

		/** A card with a head that does not fit, alone on its page. */
		const headed = (props: Record<string, string> = {}, width = 390) => openFixture('CardHeadFixture', { theme, width, height: 1400, props });
		/** How far down, from the top of the card, each of its texts and its button is there, not cut: under whatever paints nothing over it too; 0 for what is not. */
		const depths = (page: FixturePage) =>
			page.evaluate(() => {
				const card = document.querySelector('.t-card')!.getBoundingClientRect();
				return ['.t-card-head > div > span', '.t-card-body p', '.t-card-foot > button'].map((part) => {
					const element = document.querySelector(part)!;
					const { top, bottom, left } = element.getBoundingClientRect();
					let low = 0;
					for (let y = top + 0.5; y < bottom; y += 1) if (document.elementsFromPoint(left + 8, y).includes(element)) low = Math.round(y - card.top);
					return low;
				});
			});

		for (const width of [390, 320]) {
			it(`cuts what of its head cannot break at ${width}, before its options, and the page gets no sideways scroll`, async () => {
				const page = await headed({ stuck: '1' }, width);
				try {
					expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
					const under = await page.evaluate(() => {
						const word = document.querySelector('.t-card-head > div > span > .t-badge')!;
						const column = word.closest('.t-card-head > div')!.getBoundingClientRect();
						const button = document.querySelector('.t-card-head button')!.getBoundingClientRect();
						const card = document.querySelector('.t-card')!.getBoundingClientRect();
						const { top, height } = word.getBoundingClientRect();
						const found = (x: number) => document.elementsFromPoint(x, top + height / 2).includes(word);
						// Inside its column, just past it, under its options and past the card
						return [column.right - 2, column.right + 2, button.left + button.width / 2, card.right + 4].map(found);
					});
					expect(under).toEqual([true, false, false, false]);
					await options(page.raw).click();
					await page.settled();
					expect(await reached(page, '.t-card')).toEqual(ALL);
				} finally {
					await page.close();
				}
			});
		}

		// Words in the head, and how far down its head, its content and its button are seen: what the card drew before t-card-clip
		for (const [words, seen] of [['1', [62, 102, 232]], ['8', [188, 228, 251]], ['10', [224, 251, 0]], ['14', [251, 0, 0]], ['30', [251, 0, 0]]] as const) {
			it(`draws nothing under its edge with a head of ${words} long words`, async () => {
				const page = await headed({ words });
				try {
					expect((await page.rect('.t-card')).height).toBe(252);
					const found = await depths(page);
					// The head, past 252, is cut at the edge
					seen.forEach((depth, at) => expect(Math.abs(found[at] - depth), `part ${at}: ${found}`).toBeLessThanOrEqual(1));
					expect(Math.max(...found)).toBeLessThanOrEqual(252);
				} finally {
					await page.close();
				}
			});
		}

		it('keeps whole the rings of focus of its options and of a card that opens its detail', async () => {
			const tab = async (page: FixturePage) => page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
			const dot = async (page: FixturePage, x: number, y: number) => (await page.raw.screenshot({ clip: { x: x - 0.5, y: y - 0.5, width: 1, height: 1 } })).toString('base64');
			for (const href of [undefined, '#taller']) {
				const page = await headed(href ? { words: '1', href } : { words: '1' });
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
				const page = await openFixture('CardStackFixture', { theme, width: 390, height: 900, props: next ? { next } : {} });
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

		// A head of 11 words or more leaves no room under it: nothing of the card may be left under its edge to be touched or scrolled to
		for (const words of ['9', '10', '11', '14', '30']) {
			it(`has no box found or counted under its edge with a head of ${words} long words`, async () => {
				const page = await openFixture('CardHeadFixture', { theme, width: 390, height: 200, props: { words } });
				try {
					const under = await page.evaluate(() => {
						const telar = document.querySelector<HTMLElement>('.telar')!;
						Object.assign(telar.style, { minHeight: '0', paddingBottom: '0' });
						// A closed menu reaches past its button in any card: only the card is asked about
						document.querySelector('.t-menu-wrap')!.remove();
						const card = document.querySelector('.t-card')!;
						window.scrollTo(0, document.documentElement.scrollHeight);
						const { left, right, bottom } = card.getBoundingClientRect();
						const found = new Set<string>();
						for (let y = bottom + 0.5; y < bottom + 40; y += 1)
							for (let x = left + 30; x < right - 30; x += 40) {
								const element = document.elementFromPoint(x, y);
								if (element && card.contains(element)) found.add(element.className || element.tagName);
							}
						return { found: [...found], scrolled: document.documentElement.scrollHeight - Math.round(bottom + window.scrollY) };
					});
					expect(under).toEqual({ found: [], scrolled: 0 });
				} finally {
					await page.close();
				}
			});
		}
	});
}
