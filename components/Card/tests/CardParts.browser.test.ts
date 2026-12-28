import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

/** The room between each part of a card and the next one. */
const gaps = (page: FixturePage, card: string) =>
	page.raw.locator(`${card} article`).evaluate((el) => Array.from(el.children).slice(1).map((part, at) => part.getBoundingClientRect().top - el.children[at].getBoundingClientRect().bottom - parseFloat(getComputedStyle(part).marginTop)));

for (const theme of behaviorThemes) {
	describe(`the parts of Card (${theme})`, () => {
		const open = () => openFixture('CardPartsFixture', { theme, width: 390, height: 1400, touch: true });

		it('sets its title, its detail line and its help in sans, at 16/24, 13/18 and 13/18', async () => {
			const page = await open();
			try {
				const names = ['fontFamily', 'fontSize', 'lineHeight', 'fontWeight'];
				const sans = await page.evaluate(() => {
					const box = document.querySelector('.telar')!.appendChild(document.createElement('i'));
					box.style.fontFamily = 'var(--font-text)';
					const { fontFamily } = getComputedStyle(box);
					box.remove();
					return fontFamily;
				});
				expect(await page.style('#text h4', names)).toEqual({ fontFamily: sans, fontSize: '16px', lineHeight: '24px', fontWeight: '500' });
				expect(await page.style('#text h4 + span', names)).toEqual({ fontFamily: sans, fontSize: '13px', lineHeight: '18px', fontWeight: '400' });
				expect(await page.style('#text .t-help', names)).toEqual({ fontFamily: sans, fontSize: '13px', lineHeight: '18px', fontWeight: '400' });
			} finally {
				await page.close();
			}
		});

		it('measures what it holds, with its actions at the bottom, 20 from its edge', async () => {
			const page = await open();
			try {
				const [card, head, foot] = [await page.rect('#actions article'), await page.rect('#actions .t-card-head'), await page.rect('#actions .t-card-foot')];
				expect([head.top - card.top, card.bottom - foot.bottom]).toEqual([20, 20]);
				expect(await gaps(page, '#actions')).toEqual([16, 16]);
			} finally {
				await page.close();
			}
		});

		it('opens its detail from its empty part, and its ring of focus goes around the whole card, not cut', async () => {
			const page = await open();
			try {
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('#taller');
				expect(await page.style('#open article', ['overflow', 'outlineStyle', 'outlineOffset'])).toEqual({ overflow: 'visible', outlineStyle: 'solid', outlineOffset: '2px' });
				expect((await page.style('#open a', ['outlineStyle'])).outlineStyle).toBe('none');
				const card = await page.rect('#open article');
				await page.raw.touchscreen.tap(card.left + 60, card.bottom - 10);
				await expect.poll(() => page.evaluate(() => location.hash)).toBe('#taller');
			} finally {
				await page.close();
			}
		});

		it('puts its head, its content and its foot in that order, 16 apart, as the blocks of its content', async () => {
			const page = await open();
			try {
				expect(await page.raw.locator('#mixed article').evaluate((el) => Array.from(el.children).map((part) => part.className))).toEqual(['t-card-head', 't-card-body', 't-card-foot']);
				expect(await gaps(page, '#mixed')).toEqual([16, 16]);
				const [line, total] = [await page.rect('#mixed .t-card-body > p'), await page.rect('#mixed .t-card-body > .t-total')];
				expect(total.top - line.bottom).toBe(16);
			} finally {
				await page.close();
			}
		});

		it('leaves no room for a content that has nothing to show', async () => {
			const page = await open();
			try {
				expect((await page.rect('#empty article')).height).toBe((await page.rect('#bare article')).height);
			} finally {
				await page.close();
			}
		});
	});
}
