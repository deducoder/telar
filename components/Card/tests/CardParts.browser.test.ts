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

		it('measures 252 with content and `fixed`, with its actions at the bottom', async () => {
			const page = await open();
			try {
				for (const card of ['#fixed', '#fixed-actions']) expect((await page.rect(`${card} article`)).height, card).toBe(252);
				const [card, foot] = [await page.rect('#fixed-actions article'), await page.rect('#fixed-actions .t-card-foot')];
				expect(card.bottom - foot.bottom).toBe(20);
			} finally {
				await page.close();
			}
		});

		it('opens its detail from its empty part with `fixed`, and its ring of focus goes around the whole card, not cut', async () => {
			const page = await open();
			try {
				await page.raw.keyboard.press(page.engine === 'webkit' ? 'Alt+Tab' : 'Tab');
				expect(await page.evaluate(() => document.activeElement?.getAttribute('href'))).toBe('#taller');
				// What is under the head is cut inside the card, so the ring is the card's own and not the one of the link
				expect(await page.style('#fixed article', ['overflow', 'outlineStyle', 'outlineOffset'])).toEqual({ overflow: 'visible', outlineStyle: 'solid', outlineOffset: '2px' });
				expect((await page.style('#fixed .t-card-clip', ['overflow'])).overflow).toBe('hidden');
				expect((await page.style('#fixed a', ['outlineStyle'])).outlineStyle).toBe('none');
				const card = await page.rect('#fixed article');
				await page.raw.touchscreen.tap(card.left + 60, card.bottom - 20);
				await expect.poll(() => page.evaluate(() => location.hash)).toBe('#taller');
			} finally {
				await page.close();
			}
		});

		it('puts the summary of before, its content and the total in that order, 16 apart', async () => {
			const page = await open();
			try {
				expect(await page.raw.locator('#mixed article').evaluate((el) => Array.from(el.children).map((part) => part.className))).toEqual(['t-card-head', 't-card-sum', 't-card-body', 't-total', 't-card-foot']);
				expect((await gaps(page, '#mixed')).slice(0, 3)).toEqual([16, 16, 16]);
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
