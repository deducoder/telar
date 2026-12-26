import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The first family of the computed font of `selector` and the first one of `--font-text`, without quotes. */
const families = (page: Awaited<ReturnType<typeof openFixture>>, selector: string) =>
	page.raw.evaluate((one) => {
		const first = (stack: string) => stack.split(',')[0].trim().replace(/^["']|["']$/g, '');
		return [first(getComputedStyle(document.querySelector(one)!).fontFamily), first(getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-text'))];
	}, selector);

const probe = (variable: string, prop: string) =>
	`(() => { const e = document.createElement('i'); e.style.${prop} = 'var(${variable})'; document.querySelector('.telar').append(e); const c = getComputedStyle(e).${prop}; e.remove(); return c; })()`;

describe('CodeDisplay as a reward card', () => {
	for (const theme of behaviorThemes) {
		it(`with a logo draws it where and as large as StampCard does, with the same name (${theme})`, async () => {
			const page = await openFixture('StampCardFixture', { theme, props: { logo: 'opaque' }, width: 392, height: 900 });
			try {
				const [plain, coded] = [await page.rect('#plain .t-code--card'), await page.rect('#coded .t-code--card')];
				const [a, b] = [await page.rect('#plain .t-code-logo'), await page.rect('#coded .t-code-logo')];
				expect([b.left - coded.left, b.top - coded.top, b.width, b.height]).toEqual([a.left - plain.left, a.top - plain.top, a.width, a.height]);
				expect(await page.raw.getAttribute('#coded .t-code-logo', 'alt')).toBe('Café La Esquina');
				const [ha, hb] = [await page.rect('#plain h3'), await page.rect('#coded h3')];
				expect(hb.top - coded.top).toBe(ha.top - plain.top);
			} finally {
				await page.close();
			}
		});

		it(`is a box on surface-alt with 24/16 padding, a sans 500 16/24 title and a muted progress line (${theme})`, async () => {
			const page = await openFixture('RewardCardFixture', { theme });
			try {
				const box = await page.style('.t-code--card', ['paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight', 'backgroundColor', 'alignItems']);
				expect([box.paddingTop, box.paddingBottom, box.paddingLeft, box.paddingRight]).toEqual(['24px', '24px', '16px', '16px']);
				expect(box.alignItems).toBe('center');
				expect(box.backgroundColor).toBe(await page.evaluate<string>(probe('--surface-alt', 'backgroundColor')));
				const h = await page.style('.t-code-head h3', ['fontSize', 'lineHeight', 'fontFamily', 'fontWeight']);
				expect([h.fontSize, h.lineHeight, h.fontWeight]).toEqual(['16px', '24px', '500']);
				const [family, text] = await families(page, '.t-code-head h3');
				expect(family).toBe(text);
				const p = await page.style('.t-code-head p', ['color', 'fontSize', 'lineHeight']);
				expect(p.color).toBe(await page.evaluate<string>(probe('--text-muted', 'color')));
				expect([p.fontSize, p.lineHeight]).toEqual(['15px', '22px']);
				const qr = await page.rect('.t-qrtile');
				expect(Math.round(qr.width)).toBe(200);
				expect((await page.style('.t-code .val', ['fontSize'])).fontSize).toBe('32px');
			} finally {
				await page.close();
			}
		});

		it(`lays the stamps in 5 equal columns with 16 between them, none under 44 (${theme})`, async () => {
			const page = await openFixture('RewardCardFixture', { theme });
			try {
				const boxes = await page.evaluate<{ left: number; top: number; width: number; height: number }[]>(`[...document.querySelectorAll('.t-stamps > .t-stamp')].map((el) => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, width: b.width, height: b.height }; })`);
				expect(boxes).toHaveLength(10);
				for (const b of boxes) {
					expect(b.width).toBeGreaterThanOrEqual(44);
					expect(Math.abs(b.width - b.height)).toBeLessThan(0.5);
					expect(Math.abs(b.width - boxes[0].width)).toBeLessThan(0.5);
				}
				const row = boxes.slice(0, 5);
				for (let i = 1; i < 5; i++) expect(Math.round(row[i].left - (row[i - 1].left + row[i - 1].width))).toBe(16);
				expect(new Set(boxes.slice(5).map((b) => Math.round(b.top))).size).toBe(1);
				expect(Math.round(boxes[5].top - (boxes[0].top + boxes[0].height))).toBe(16);
			} finally {
				await page.close();
			}
		});

		it(`gives earned stamps the accent, pending ones the surface and a filled gift when complete (${theme})`, async () => {
			const page = await openFixture('RewardCardFixture', { theme });
			try {
				const accent = await page.evaluate<string>(probe('--accent', 'backgroundColor'));
				const surface = await page.evaluate<string>(probe('--surface', 'backgroundColor'));
				expect((await page.style('.t-stamp.is-on', ['backgroundColor'])).backgroundColor).toBe(accent);
				expect((await page.style('.t-stamp:not(.is-on):not(.t-stamp--gift)', ['backgroundColor'])).backgroundColor).toBe(surface);
				expect((await page.style('.t-stamp--gift', ['backgroundColor'])).backgroundColor).toBe(surface);
			} finally {
				await page.close();
			}
			const done = await openFixture('RewardCardFixture', { theme, props: { earned: '10' } });
			try {
				const accent = await done.evaluate<string>(probe('--accent', 'backgroundColor'));
				expect((await done.style('.t-stamp--gift', ['backgroundColor'])).backgroundColor).toBe(accent);
			} finally {
				await done.close();
			}
		});

		it(`says a paused card in the text color at weight 500 (${theme})`, async () => {
			const page = await openFixture('RewardCardFixture', { theme, props: { paused: 'yes' } });
			try {
				const p = await page.style('.t-code-head p', ['color', 'fontWeight']);
				expect(p.color).toBe(await page.evaluate<string>(probe('--text', 'color')));
				expect(p.fontWeight).toBe('500');
			} finally {
				await page.close();
			}
		});
	}
});
