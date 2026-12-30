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
			expect((await page.style(TITLE, ['fontFamily'])).fontFamily).toContain('IBM Plex Serif');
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

	/** Whether the title starts under the buttons, how far from them, and whether a word of it is broken in two. */
	const lay = (page: FixturePage) =>
		page.raw.evaluate(() => {
			const [title, acts] = ['.t-appbar h1', '.t-appbar-acts'].map((one) => document.querySelector(one)!.getBoundingClientRect());
			const text = document.querySelector('.t-appbar h1')!.firstChild!;
			const broken = [...text.textContent!.matchAll(/\S+/g)].some(({ index, 0: word }) => {
				const range = document.createRange();
				range.setStart(text, index);
				range.setEnd(text, index + word.length);
				return range.getClientRects().length > 1;
			});
			return { under: title.top >= acts.bottom, gap: Math.round(title.top >= acts.bottom ? title.top - acts.bottom : acts.left - title.right), broken, out: document.documentElement.scrollWidth > innerWidth };
		});
	for (const [title, width, acts, under] of [
		['Hoy', 320, '3', false],
		['Elementos', 320, '2', false],
		['Elementos', 320, '3', true],
		['Elementos', 320, '5', true],
		['Elementos por entregar hoy', 320, '3', true],
		['Elementos', 360, '3', false],
		['Elementos por entregar hoy', 360, '3', false],
		['Configuraciones', 320, '2', true],
		['Hoy no hay reprogramaciones', 390, '3', true]
	] as const) {
		it(`leaves «${title}» ${under ? 'under' : 'beside'} ${acts} actions at ${width}, with no word broken`, async () => {
			const page = await openFixture('AppBarFixture', { ...phone, width, props: { title, acts } });
			try {
				await expect.poll(async () => (await lay(page)).under).toBe(under);
				const { gap, broken, out } = await lay(page);
				expect([broken, out]).toEqual([false, false]);
				if (under) expect(gap).toBe(12);
				else expect(gap).toBeGreaterThanOrEqual(12);
			} finally {
				await page.close();
			}
		});
	}

	it('goes under the buttons when a word misses its place by less than a pixel', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, props: { title: 'Elementos', acts: '3' } });
		try {
			await page.raw.evaluate(() => document.fonts.ready);
			const word = await page.raw.evaluate(() => {
				const range = document.createRange();
				range.selectNodeContents(document.querySelector('.t-appbar h1')!);
				return range.getBoundingClientRect().width;
			});
			for (const [spare, under] of [
				[-0.3, true],
				[0.3, false]
			] as const) {
				// The three buttons take 148, with 12 between them and the title
				await page.raw.evaluate((width) => void Object.assign(document.querySelector<HTMLElement>('#page')!.style, { boxSizing: 'content-box', width: `${width}px` }), word + spare + 12 + 148);
				await expect.poll(async () => (await lay(page)).under, `${spare}`).toBe(under);
				expect((await lay(page)).broken, `${spare}`).toBe(false);
			}
		} finally {
			await page.close();
		}
	});

	for (const [what, props] of [
		['.t-appbar-title .t-appbar-mark', { status: 'Pendiente de entrega' }],
		['.t-appbar-title>p', { subtitle: 'Reprogramaciones internacionales' }]
	] as const) {
		it(`goes under the buttons when what follows the title does not fit beside them: ${what}`, async () => {
			const page = await openFixture('AppBarFixture', { ...phone, width: 320, props: { title: 'Hoy', acts: '3', ...props } });
			try {
				await expect.poll(async () => (await lay(page)).under).toBe(true);
				const [one, acts] = [await page.rect(what), await page.rect('.t-appbar-acts')];
				expect(one.top).toBeGreaterThanOrEqual(acts.bottom);
				expect(one.right).toBeLessThanOrEqual(320 - 16);
			} finally {
				await page.close();
			}
		});
	}

	it('follows a title, actions and a screen that change, and does not move the title while the page scrolls', async () => {
		const page = await openFixture('AppBarFixture', { ...phone, width: 320, props: { title: 'Elementos', acts: '3', sticky: 'yes', lines: '40' } });
		const change = (next: Record<string, string>) => page.raw.evaluate((next) => (window as unknown as { change(next: object): void }).change(next), next);
		const under = async () => (await lay(page)).under;
		try {
			await expect.poll(under).toBe(true);
			const tall = (await page.rect('.t-appbar')).height;
			await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 500));
			await expect.poll(() => page.raw.locator('.t-appbar-acts .t-headpill').count()).toBe(0);
			await page.settled();
			// The buttons are one now, and the title keeps its place: what is under it does not jump
			expect((await page.rect('.t-appbar')).height).toBe(tall);
			await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 0));
			await expect.poll(() => page.raw.locator('.t-appbar-acts .t-headpill').count()).toBe(1);
			await change({ acts: '1' });
			await expect.poll(under).toBe(false);
			await change({ acts: '3' });
			await expect.poll(under).toBe(true);
			await change({ title: 'Hoy' });
			await expect.poll(under).toBe(false);
			await change({ title: 'Elementos' });
			await expect.poll(under).toBe(true);
			// Its place and not the window: WebKit keeps the width of a phone until its second change
			await page.raw.evaluate(() => void (document.querySelector<HTMLElement>('#page')!.style.width = '358px'));
			await expect.poll(under).toBe(false);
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
