import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

const LONG = 'Supercalifragilisticoespialidosamente'.repeat(2);

describe('the zones of a side panel', () => {
	it.each([[1440, '24px', '32px'], [1024, '20px', '28px']])('give a title of the head the voice of a title at %s, and any style of the product wins over it', async (width, fontSize, lineHeight) => {
		const page = await openFixture('SidePanelZonesFixture', { width, height: 800 });
		try {
			const voice = () => page.style('.t-sidepanel-head h2', ['fontSize', 'lineHeight', 'fontWeight', 'marginTop', 'fontFamily']);
			expect(await voice()).toEqual({ fontSize, lineHeight, fontWeight: '400', marginTop: '0px', fontFamily: expect.stringContaining('Plex Serif') });
			await page.raw.addStyleTag({ content: 'h2{font-size:30px}' });
			expect((await voice()).fontSize).toBe('30px');
		} finally {
			await page.close();
		}
	});

	it('write what the product puts in them with the letter of Telar where the page gives none, and the product can choose another', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800 });
		try {
			const voice = () => page.style('.line', ['fontFamily', 'fontSize', 'lineHeight']);
			expect(await voice()).toEqual({ fontFamily: expect.stringContaining('Plex Sans'), fontSize: '16px', lineHeight: '24px' });
			await page.raw.addStyleTag({ content: 'p{font:13px/18px monospace}' });
			expect(await voice()).toEqual({ fontFamily: 'monospace', fontSize: '13px', lineHeight: '18px' });
		} finally {
			await page.close();
		}
	});

	it('have 16 between them, 20 over the head and 24 at the other sides, and give a decision pair the whole width of the foot', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800, props: { foot: 'decide', lines: '80' } });
		try {
			const [panel, head, line, body, pair, accept] = await Promise.all(['.t-sidepanel', '#head', '.line', '.t-sidepanel-body', '#foot', '#foot .t-btn--primary'].map((one) => page.rect(one)));
			expect([head.top - panel.top, head.left - panel.left, line.top - head.bottom, line.left - panel.left].map(Math.round)).toEqual([20, 24, 16, 24]);
			// The content keeps 4 of the 16 for a focus outline, and goes from side to side of the panel
			expect([pair.top - body.bottom, body.width - panel.width, pair.width, panel.right - accept.right, panel.bottom - accept.bottom].map(Math.round)).toEqual([12, 0, 352, 24, 24]);
		} finally {
			await page.close();
		}
	});

	it('break a long word inside the panel', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1024, height: 800, props: { word: LONG } });
		try {
			const over = await page.evaluate(() => {
				const right = document.querySelector('.t-sidepanel')!.getBoundingClientRect().right - 24;
				return ['#head h2', '#word', '#footword'].map((query) => {
					const range = document.createRange();
					range.selectNodeContents(document.querySelector(query)!);
					return range.getBoundingClientRect().right <= right + 0.5;
				});
			});
			expect(over).toEqual([true, true, true]);
		} finally {
			await page.close();
		}
	});

	it('move a control placed in the content along with it, and cut the content in the round corners', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800, props: { lines: '80', placed: 'yes', head: 'none', foot: 'none' } });
		try {
			const before = await page.rect('#placed');
			await page.raw.evaluate(() => (document.querySelector('.t-sidepanel-body')!.scrollTop = 30));
			expect(Math.round(before.top - (await page.rect('#placed')).top)).toBe(30);
			const seen = await page.evaluate(() => {
				const box = document.querySelector('.t-sidepanel')!.getBoundingClientRect();
				const inside = (x: number, y: number) => !!document.elementFromPoint(x, y)?.closest('.t-sidepanel');
				return [inside(box.left + 3, box.top + 3), inside(box.right - 3, box.bottom - 3), inside(box.left + box.width / 2, box.top + 3)];
			});
			expect(seen).toEqual([false, false, true]);
		} finally {
			await page.close();
		}
	});

	it.each(['block', 'column'])('stay in the height of a %s that has one, with the foot in it, and only the content scrolls', async (box) => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800, props: { box, lines: '80' } });
		try {
			const [outer, panel, save] = await Promise.all(['#box', '.t-sidepanel', '#save'].map((one) => page.rect(one)));
			expect([Math.round(panel.bottom), Math.round(save.bottom)]).toEqual([Math.round(outer.bottom), Math.round(outer.bottom) - 24]);
			expect(await page.raw.locator('.t-sidepanel-body').evaluate((body) => body.scrollHeight > body.clientHeight)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('are as tall as what they hold in a block that is taller', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800, props: { box: 'block' } });
		try {
			expect((await page.rect('.t-sidepanel')).height).toBeLessThan(300);
			expect(await page.raw.locator('.t-sidepanel').getAttribute('tabindex')).toBeNull();
		} finally {
			await page.close();
		}
	});

	it.each(['block', 'column'])('are no wider than a %s narrower than the panel', async (box) => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800, props: { box, boxed: '300', width: '520' } });
		try {
			expect((await page.rect('.t-sidepanel')).width).toBe(300);
		} finally {
			await page.close();
		}
	});

	it('keep whole the word of a button beside a long title', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800 });
		try {
			const lines = await page.evaluate(() => {
				const head = document.querySelector('.t-sidepanel-head')!;
				head.innerHTML = '<div style="display:flex"><h2></h2><button type="button" style="font:inherit">Cerrar</button><a class="t-btn t-btn--text" href="#a">Editar</a></div>';
				head.querySelector('h2')!.textContent = 'Un título muy largo que no cabe en una sola línea junto a sus dos botones y sigue';
				return [...head.querySelectorAll('button, a')].map((one) => {
					const range = document.createRange();
					range.selectNodeContents(one);
					return range.getClientRects().length;
				});
			});
			expect(lines).toEqual([1, 1]);
		} finally {
			await page.close();
		}
	});

	it('still break a word of a button that is longer than the panel', async () => {
		const page = await openFixture('SidePanelZonesFixture', { width: 1440, height: 800 });
		try {
			const over = await page.raw.evaluate((word) => {
				document.querySelector('.t-sidepanel-foot')!.innerHTML = `<button type="button">${word}</button>`;
				const foot = document.querySelector('.t-sidepanel-foot')!;
				return foot.scrollWidth - foot.clientWidth;
			}, LONG);
			expect(over).toBe(0);
		} finally {
			await page.close();
		}
	});
});
