import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const phone = { width: 390, height: 844, touch: true } as const;
const TITLE = '.t-appbar h1';
const BACK = '.t-appbar a.t-iconbtn';

/** Where a piece is from the top left corner of the head, and its size. */
async function at(page: FixturePage, selector: string) {
	const [head, one] = [await page.rect('.t-appbar'), await page.rect(selector)];
	return [one.left - head.left, one.top - head.top, one.width, one.height].map(Math.round);
}

describe('AppBar on a phone', () => {
	it('writes the title as the one h1 of the screen, with the line under it only when there is one', async () => {
		const page = await openFixture('AppBarFixture', phone);
		try {
			expect(await page.raw.locator('h1').allTextContents()).toEqual(['Elementos']);
			expect(await page.raw.locator('.t-appbar p').count()).toBe(0);
			expect(await page.style(TITLE, ['fontSize', 'lineHeight', 'fontWeight'])).toEqual({ fontSize: '28px', lineHeight: '36px', fontWeight: '400' });
			expect(await page.style(TITLE, ['fontFamily'])).toEqual({ fontFamily: await page.raw.evaluate(() => getComputedStyle(document.querySelector('.telar')!).getPropertyValue('--font-title').trim()).then((family) => family) });
		} finally {
			await page.close();
		}
		const named = await openFixture('AppBarFixture', { ...phone, props: { subtitle: 'Los de hoy' } });
		try {
			expect(await named.raw.locator('.t-appbar p').textContent()).toBe('Los de hoy');
			const [title, line] = [await named.rect(TITLE), await named.rect('.t-appbar p')];
			expect([line.left - title.left, line.top - title.bottom, line.height]).toEqual([0, 4, 24]);
			expect(await named.raw.evaluate(() => getComputedStyle(document.querySelector('.t-appbar p')!).color)).not.toBe(await named.raw.evaluate(() => getComputedStyle(document.querySelector('h1')!).color));
		} finally {
			await named.close();
		}
	});

	it('puts the buttons in one line of 44 and the title 12 under it, at any gap of the page', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, props: { back: 'yes', own: 'yes' } });
		try {
			expect(await at(page, BACK)).toEqual([0, 0, 44, 44]);
			expect(await at(page, '#own')).toEqual([314, 0, 44, 44]);
			expect((await at(page, TITLE)).slice(0, 2)).toEqual([0, 56]);
			expect((await at(page, '#content'))[1]).toBe(56 + 36 + 20);
		} finally {
			await page.close();
		}
	});

	it('takes the title up to the line of the buttons when there is no way back, and draws no line with nothing in it', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, props: { own: 'yes' } });
		try {
			expect((await at(page, TITLE)).slice(0, 2)).toEqual([0, 4]);
			expect(await at(page, '#own')).toEqual([314, 0, 44, 44]);
			expect((await page.rect('.t-appbar')).height).toBe(44);
		} finally {
			await page.close();
		}
		const alone = await openFixture('AppBarFixture', phone);
		try {
			expect((await at(alone, TITLE)).slice(0, 2)).toEqual([0, 0]);
			expect((await alone.rect('.t-appbar')).height).toBe(36);
		} finally {
			await alone.close();
		}
	});

	it('sends a long title to another line, never under the buttons nor out of the screen', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, width: 320, props: { own: 'yes', long: 'yes', subtitle: 'Los de hoy' } });
		try {
			const [title, own] = [await page.rect(TITLE), await page.rect('#own')];
			expect(title.height).toBeGreaterThanOrEqual(72);
			expect(own.left - title.right).toBeGreaterThanOrEqual(12);
			expect(own.top).toBe((await page.rect('.t-appbar')).top);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
		} finally {
			await page.close();
		}
	});

	it('goes back with a link that says where it leads', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, props: { back: 'yes' } });
		try {
			await page.raw.getByRole('link', { name: 'Regresar a Inicio' }).click();
			expect(await page.evaluate<string>('location.hash')).toBe('#origen');
		} finally {
			await page.close();
		}
		const first = await openFixture('AppBarFixture', phone);
		try {
			expect(await first.raw.getByRole('link').count()).toBe(0);
		} finally {
			await first.close();
		}
	});
});
