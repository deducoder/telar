import { afterAll, describe, expect, it } from 'vitest';
import { atRest, closeHarness, openFixture, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

/** The most a test of a page kept busy may take: each look waits for frames that a busy page draws far apart. */
const LOADED = 120_000;

const paint = (value: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = '${value}'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;
const probe = (variable: string, prop: string) => paint(`var(${variable})`, prop);

for (const theme of behaviorThemes) {
	describe(`row and photo card that sell (${theme})`, () => {
		it('puts a 48 thumb, one line of name, the price 17/24 at 500 tabular, and a 44 accent add button', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const thumb = await page.rect('#r1 .t-img--thumb');
				expect([Math.round(thumb.width), Math.round(thumb.height)]).toEqual([48, 48]);
				const price = await page.style('#r1 .t-row-price b', ['fontSize', 'lineHeight', 'fontWeight', 'fontVariantNumeric']);
				expect([price.fontSize, price.lineHeight, price.fontWeight]).toEqual(['17px', '24px', '500']);
				expect(price.fontVariantNumeric).toContain('tabular-nums');
				const btn = await page.rect('#r1 .t-iconbtn');
				expect([Math.round(btn.width), Math.round(btn.height)]).toEqual([44, 44]);
				expect((await page.style('#r1 .t-iconbtn', ['backgroundColor'])).backgroundColor).toBe(await page.evaluate<string>(probe('--accent', 'backgroundColor')));
				const p = await page.rect('#r1 .t-row-price');
				expect(p.right).toBeLessThanOrEqual(btn.left);
				const long = await page.rect('#long');
				expect(Math.round(long.height)).toBe(24);
			} finally {
				await page.close();
			}
		});

		it('keeps the prices in one column and starts the text on the same line with or without a photo', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const rights = await page.evaluate<number[]>(`['#r1','#r2','#r3'].map((r) => document.querySelector(r + ' .t-row-price').getBoundingClientRect().right)`);
				expect(new Set(rights.map(Math.round)).size).toBe(1);
				const lefts = await page.evaluate<number[]>(`['#r1','#r2'].map((r) => document.querySelector(r + ' .t-row-b').getBoundingClientRect().left)`);
				expect(Math.round(lefts[0])).toBe(Math.round(lefts[1]));
				const empty = await page.rect('#r2 .t-thumb-empty');
				expect([Math.round(empty.width), Math.round(empty.height)]).toEqual([48, 48]);
				expect((await page.style('#r2 .t-thumb-empty', ['backgroundColor', 'color'])).backgroundColor).toBe(await page.evaluate<string>(paint('color-mix(in srgb, var(--text) 5%, transparent)', 'backgroundColor')));
				expect((await page.style('#r2 .t-thumb-empty', ['color'])).color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
				const icon = await page.rect('#r2 .t-thumb-empty .t-ico');
				expect(Math.round(icon.width)).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('strikes the previous price below the current one and mutes an unavailable item', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const now = await page.rect('#now');
				const was = await page.rect('#was');
				expect(was.top).toBeGreaterThanOrEqual(now.bottom - 0.5);
				const s = await page.style('#was', ['textDecorationLine', 'fontSize']);
				expect(s.textDecorationLine).toBe('line-through');
				expect(s.fontSize).toBe('13px');
				const off = await page.style('#off-price b', ['fontWeight', 'color']);
				expect(off.fontWeight).toBe('400');
				expect(off.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
				expect(await page.evaluate<number>(`document.querySelectorAll('#r4 .t-iconbtn').length`)).toBe(0);
			} finally {
				await page.close();
			}
		});

		it('fills the photo slot of a card without photo with the image icon, at the size and corner of the photo', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				for (const [empty, full] of [['#n2', '#n1'], ['#n3', '#n4'], ['#n5', '#n6']]) {
					const a = await page.rect(`${empty} .ph`);
					const b = await page.rect(`${full} .ph`);
					expect([Math.round(a.width), Math.round(a.height)], empty).toEqual([Math.round(b.width), Math.round(b.height)]);
					expect((await page.style(`${empty} .ph`, ['borderTopLeftRadius'])).borderTopLeftRadius, empty).toBe((await page.style(`${full} .ph`, ['borderTopLeftRadius'])).borderTopLeftRadius);
					const icon = await page.rect(`${empty} .ph .t-ico`);
					expect(Math.round(icon.width), empty).toBe(32);
					expect(Math.abs(icon.left + icon.width / 2 - (a.left + a.width / 2)), empty).toBeLessThan(1);
					expect(Math.abs(icon.top + icon.height / 2 - (a.top + a.height / 2)), empty).toBeLessThan(1);
					expect(Math.round((await page.rect(empty)).height), empty).toBe(Math.round((await page.rect(full)).height));
				}
			} finally {
				await page.close();
			}
		});

		it('centers the icon of a large card without photo between the top of the photo and its plate, with the plate where the photo puts it', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const card = await page.rect('#n7');
				const plate = await page.rect('#n7 .t-card-plate');
				const empty = await page.rect('#n8');
				expect(Math.round(empty.height)).toBe(Math.round(card.height));
				for (const id of ['#n8', '#n9']) {
					const box = await page.rect(id);
					const ph = await page.rect(`${id} .ph`);
					const own = await page.rect(`${id} .t-card-plate`);
					const icon = await page.rect(`${id} .ph .t-ico`);
					expect([Math.round(ph.width), Math.round(ph.height)], id).toEqual([342, 342]);
					expect([Math.round(own.left - box.left), Math.round(box.bottom - own.bottom), Math.round(own.width)], id).toEqual([Math.round(plate.left - card.left), Math.round(card.bottom - plate.bottom), Math.round(plate.width)]);
					expect(Math.abs(icon.top + icon.height / 2 - (ph.top + own.top) / 2), id).toBeLessThan(1);
					expect(Math.abs(icon.left + icon.width / 2 - (ph.left + ph.width / 2)), id).toBeLessThan(1);
					const onTop = await page.evaluate<boolean>(`(() => { const p = document.querySelector('${id} .t-card-plate'); p.scrollIntoView({ block: 'center' }); const r = p.getBoundingClientRect(); return p.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 4)); })()`);
					expect(onTop, `${id} plate over the photo`).toBe(true);
				}
			} finally {
				await page.close();
			}
		});

		it('links the name and photo of a row or card to its item with the look of plain text, the ring of Telar, and an add that does not open it', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const look = ['color', 'fontSize', 'fontWeight', 'lineHeight'];
				expect(await page.style('#l1 .t-row-n', look)).toEqual(await page.style('#r1 .t-row-n', look));
				expect(await page.style('#l2h', look)).toEqual(await page.style('#c2h', look));
				for (const link of ['#l1 a.t-row-b', '#l2 a.t-card-ph', '#l2h']) {
					expect((await page.style(link, ['textDecorationLine'])).textDecorationLine, link).toBe('none');
				}
				const ring = await page.evaluate<string>(`(() => { const e = document.querySelector('.telar').appendChild(document.createElement('i')); e.style.cssText = 'outline:1.5px solid var(--line-strong);outline-offset:2px'; const c = getComputedStyle(e); const r = [c.outlineStyle, c.outlineWidth, c.outlineOffset, c.outlineColor].join(' '); e.remove(); return r; })()`);
				const key = page.engine === 'webkit' ? 'Alt+Tab' : 'Tab';
				const rings: Record<string, string> = {};
				for (let i = 0; i < 40 && Object.keys(rings).length < 2; i++) {
					await page.raw.keyboard.press(key);
					const at = await page.evaluate<{ id: string; ring: string }>(`(() => { const a = document.activeElement; const c = getComputedStyle(a); return { id: a.matches('#l1 a.t-row-b') ? 'row' : a.matches('#l2 a.t-card-ph') ? 'card' : '', ring: [c.outlineStyle, c.outlineWidth, c.outlineOffset, c.outlineColor].join(' ') }; })()`);
					if (at.id) rings[at.id] = at.ring;
				}
				expect(rings).toEqual({ row: ring, card: ring });
				for (const add of ['#l1 .t-iconbtn', '#l2 .t-iconbtn']) {
					await page.raw.click(add);
					expect(await page.evaluate<string>('location.hash'), add).toBe('');
				}
			} finally {
				await page.close();
			}
		});

		// The page is also kept busy at each frame, as a loaded machine does: its transitions start late
		it.each([0, 250])('presses a card whole: a touch anywhere but its add opens its item, and the whole card shows its pressed state (page busy %i ms)', { timeout: LOADED }, async (busy) => {
			const page = await openFixture('SellFixture', { theme, width: 390, height: 844, touch: true, busy });
			try {
				await page.raw.locator('#l2').scrollIntoViewIfNeeded();
				const card = await page.rect('#l2');
				const add = await page.rect('#l2 .t-iconbtn');
				// The foot, beside the add and under the name, is not a link by itself
				await page.raw.touchscreen.tap(card.left + 16, add.top + add.height / 2);
				await expect.poll(() => page.evaluate<string>('location.hash')).toBe('#p2');
				const fill = () => page.evaluate<string>(`getComputedStyle(document.querySelector('#l2')).backgroundColor`);
				// The state of a press comes a frame after the press and its transition starts a frame later: what is read is the end of it
				const settledFill = async () => {
					await page.raw.waitForFunction(atRest);
					return fill();
				};
				const rest = await fill();
				const want = await page.evaluate<string>(`(() => { const e = document.querySelector('.telar').appendChild(document.createElement('i')); e.style.cssText = 'display:block;background:color-mix(in srgb,var(--surface-alt) 88%,var(--state-to))'; const c = getComputedStyle(e).backgroundColor; e.remove(); return c; })()`);
				expect(want).not.toBe(rest);
				await page.raw.mouse.move(card.left + 16, add.top + add.height / 2);
				await page.raw.mouse.down();
				await expect.poll(settledFill, { timeout: 15_000 }).toBe(want);
				await page.raw.mouse.up();
				// From its photo too, which leads to the same item
				const photo = await page.rect('#l2 a.t-card-ph');
				await page.raw.mouse.move(photo.left + photo.width / 2, photo.top + photo.height / 2);
				await page.raw.mouse.down();
				await expect.poll(settledFill, { timeout: 15_000 }).toBe(want);
				await page.raw.mouse.up();
			} finally {
				await page.close();
			}
		});

		it('reserves two lines for the card name, aligns the foot across the grid and puts tags over the photo at 8', async () => {
			const page = await openFixture('SellFixture', { theme });
			try {
				const h1 = await page.rect('#c1h');
				const h2 = await page.rect('#c2h');
				expect(Math.round(h1.height)).toBe(48);
				expect(Math.round(h2.height)).toBe(48);
				const foots = await page.evaluate<number[]>(`['#c1','#c2'].map((c) => document.querySelector(c + ' .t-card-foot-sell').getBoundingClientRect().top)`);
				expect(Math.round(foots[0])).toBe(Math.round(foots[1]));
				const photo = await page.rect('#c2 .t-card-ph');
				const tag = await page.rect('#c2 .t-card-tag');
				expect([Math.round(tag.left - photo.left), Math.round(tag.top - photo.top)]).toEqual([8, 8]);
				expect((await page.style('#promo', ['backgroundColor'])).backgroundColor).toBe(await page.evaluate<string>(probe('--accent-tint', 'backgroundColor')));
				expect((await page.style('#c-off', ['backgroundColor'])).backgroundColor).toBe(await page.evaluate<string>(probe('--surface-raised', 'backgroundColor')));
				const price = await page.style('#c2 .t-card-price b', ['fontSize', 'lineHeight', 'fontWeight']);
				expect([price.fontSize, price.lineHeight, price.fontWeight]).toEqual(['15px', '20px', '500']);
				const add = await page.rect('#c2 .t-iconbtn');
				const foot = await page.rect('#c2 .t-card-foot-sell');
				expect(Math.round(add.width)).toBe(44);
				expect(add.right).toBeLessThanOrEqual(foot.right + 0.5);
			} finally {
				await page.close();
			}
		});

		it('shows the photo of each card of the grid square, 1:1 instead of 4:3', async () => {
			const page = await openFixture('SellGridFixture', { theme, width: 390 });
			try {
				for (const id of ['g1', 'g2', 'g3', 'g4']) {
					const photo = await page.rect(`#${id} .ph`);
					expect(Math.round(photo.width), id).toBe(Math.round(photo.height));
				}
			} finally {
				await page.close();
			}
		});

		it('lays the grid in two columns of cards 171 x 285 with a photo of 155 x 155 on a screen of 390', async () => {
			const page = await openFixture('SellGridFixture', { theme, width: 390 });
			try {
				const columns = await page.evaluate<string[]>(`getComputedStyle(document.querySelector('#grid')).gridTemplateColumns.split(' ')`);
				expect(columns.length).toBe(2);
				const lefts = new Set<number>();
				for (const id of ['g1', 'g2', 'g3', 'g4']) {
					const card = await page.rect(`#${id}`);
					const photo = await page.rect(`#${id} .ph`);
					lefts.add(Math.round(card.left));
					expect([card.width, card.height], id).toEqual([171, 285]);
					expect([photo.width, photo.height], id).toEqual([155, 155]);
				}
				expect(lefts.size).toBe(2);
			} finally {
				await page.close();
			}
		});

		it('keeps the two lines of the name, the foot with its data and the 44 icon button, and the badges over the square photo', async () => {
			const page = await openFixture('SellGridFixture', { theme, width: 390 });
			try {
				const long = await page.rect('#g1h');
				const short = await page.rect('#g2 h4');
				expect([Math.round(long.height), Math.round(short.height)]).toEqual([48, 48]);
				expect(await page.evaluate<boolean>(`(() => { const h = document.querySelector('#g1h'); return h.scrollHeight > h.clientHeight; })()`)).toBe(true);
				for (const id of ['g1', 'g2', 'g3']) {
					const price = await page.rect(`#${id} .t-card-price b`);
					const btn = await page.rect(`#${id} .t-iconbtn`);
					const foot = await page.rect(`#${id} .t-card-foot-sell`);
					expect([Math.round(btn.width), Math.round(btn.height)], id).toEqual([44, 44]);
					expect(price.right, id).toBeLessThanOrEqual(btn.left);
					expect(btn.right, id).toBeLessThanOrEqual(foot.right + 0.5);
					const photo = await page.rect(`#${id} .ph`);
					expect(foot.top, id).toBeGreaterThanOrEqual(photo.bottom + 56);
				}
				for (const id of ['g3', 'g4']) {
					const photo = await page.rect(`#${id} .ph`);
					const tag = await page.rect(`#${id} .t-card-tag`);
					expect([Math.round(tag.left - photo.left), Math.round(tag.top - photo.top)], id).toEqual([8, 8]);
					expect(tag.bottom, id).toBeLessThanOrEqual(photo.bottom);
				}
				expect(await page.evaluate<number>(`document.querySelectorAll('#g4 .t-iconbtn').length`)).toBe(0);
			} finally {
				await page.close();
			}
		});
	});
}

describe('a small selling card in a row', () => {
	it('shows its photo or the image icon, its name in two lines at most and its price, with no add button and nothing past its 144', async () => {
		const page = await openFixture('CardRowFixture', { width: 390, height: 844, props: { small: '1' } });
		try {
			const seen = await page.raw.evaluate(() =>
				['#c1', '#c2'].map((id) => {
					const card = document.querySelector<HTMLElement>(id)!;
					const box = card.getBoundingClientRect();
					const ph = card.querySelector<HTMLElement>('.t-card-ph > .ph')!.getBoundingClientRect();
					const name = card.querySelector<HTMLElement>('h4')!;
					const price = card.querySelector<HTMLElement>('.t-card-price')!.getBoundingClientRect();
					const inside = [...card.querySelectorAll<HTMLElement>('*')].every((el) => {
						const r = el.getBoundingClientRect();
						return r.width === 0 || (r.left >= box.left - 0.5 && r.right <= box.right + 0.5);
					});
					return {
						photo: Math.round(ph.width) === Math.round(ph.height),
						icon: !!card.querySelector('.ph.t-img--empty > .t-ico'),
						lines: Math.round(name.getBoundingClientRect().height / parseFloat(getComputedStyle(name).lineHeight)),
						price: price.left - box.left,
						add: card.querySelectorAll('button').length,
						inside
					};
				})
			);
			expect(seen.map((card) => card.photo)).toEqual([true, true]);
			expect(seen.map((card) => card.icon)).toEqual([false, true]);
			expect(seen[0].lines).toBeLessThanOrEqual(2);
			expect(seen[1].lines).toBeLessThanOrEqual(2);
			for (const card of seen) {
				expect(Math.round(card.price)).toBe(20);
				expect(card.add).toBe(0);
				expect(card.inside).toBe(true);
			}
		} finally {
			await page.close();
		}
	});
});

describe('a small selling card in a row that is touched', () => {
	it('takes to its product from its photo and from its name', async () => {
		const page = await openFixture('CardRowFixture', { width: 390, height: 844, touch: true, props: { small: '1' } });
		try {
			expect(await page.attribute('#c2 a.t-card-ph', 'href')).toBe('#p2');
			expect(await page.attribute('#c2 h4 > a', 'href')).toBe('#p2');
			await page.raw.click('#c2 a.t-card-ph');
			expect(await page.evaluate<string>('location.hash')).toBe('#p2');
			await page.raw.click('#c1 h4 > a');
			expect(await page.evaluate<string>('location.hash')).toBe('#p1');
		} finally {
			await page.close();
		}
	});
});
