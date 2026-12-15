import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
const size = (box: { width: number; height: number }) => ({ width: Math.round(box.width), height: Math.round(box.height) });

for (const theme of behaviorThemes) {
	describe(`HeadPill (${theme})`, () => {
		it('measures as the pill written by hand, and so does each of its actions', async () => {
			const page = await openFixture('HeadPillComponentFixture', { ...phone, theme });
			try {
				const pill = size(await page.rect('#component .t-headpill'));
				expect(pill).toEqual(size(await page.rect('#byhand .t-headpill')));
				expect(pill).toEqual({ width: 96, height: 44 });
				for (const nth of [1, 2]) {
					const action = size(await page.rect(`#component .t-headpill > :nth-child(${nth})`));
					expect(action).toEqual(size(await page.rect(`#byhand .t-headpill > :nth-child(${nth})`)));
					expect(action).toEqual({ width: 48, height: 44 });
				}
				// The pill ends at the same place of the head, to the right of its title
				expect(Math.round((await page.rect('#component .t-headpill')).right)).toBe(Math.round((await page.rect('#byhand .t-headpill')).right));
			} finally {
				await page.close();
			}
		});

		it('draws an action that opens a menu as one more half, and tells which option was chosen', async () => {
			const page = await openFixture('HeadPillComponentFixture', { ...phone, theme });
			try {
				expect(size(await page.rect('#menu .t-headpill'))).toEqual({ width: 96, height: 44 });
				expect(size(await page.rect('#menu .t-headpill > button.t-iconbtn'))).toEqual({ width: 48, height: 44 });
				expect(Math.round((await page.rect('#menu .t-headpill')).right)).toBe(Math.round((await page.rect('#byhand .t-headpill')).right));
				await page.raw.getByRole('button', { name: 'Más opciones' }).nth(1).tap();
				await page.raw.getByText('Archivar').tap();
				await page.raw.waitForFunction(() => document.querySelector('#chosen')!.textContent === 'archive');
			} finally {
				await page.close();
			}
		});
	});
}
