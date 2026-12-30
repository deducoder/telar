import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';

afterAll(closeHarness);

const NAME = '.t-appbar-name';
/** Fits between the way back and one button at 390, and not between it and two. */
const MEDIUM = 'Elementos por entregar hoy';
/** Fits with none. */
const LONG = 'Elementos por entregar en el centro de la ciudad hoy';
const MORE = { name: 'Más opciones' };
const open = (title: string, acts = '2', width = 390, options: OpenOptions = {}) => openFixture('AppBarFixture', { width, height: 844, touch: true, ...options, props: { sticky: 'yes', back: 'yes', lines: '40', title, acts } });
const scroll = async (page: FixturePage, top: number) => {
	await page.raw.evaluate((top) => document.scrollingElement!.scrollTo(0, top), top);
	await page.settled();
};
/** The buttons at the end of the line, from left to right. */
const seen = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.t-appbar-acts :is(button,a):not([role="menuitem"])')].filter((one) => one.checkVisibility({ visibilityProperty: true })).map((one) => one.getAttribute('aria-label') ?? one.textContent!.trim())
	);
const ALL = ['Crear elemento', 'Buscar'];
/** Whether the name is cut, and how far it stays from what is at each of its sides. */
const name = (page: FixturePage) =>
	page.raw.evaluate(() => {
		const one = document.querySelector<HTMLElement>('.t-appbar-name')!;
		const box = one.getBoundingClientRect();
		const back = document.querySelector('.t-appbar-back')!.getBoundingClientRect();
		const acts = document.querySelector('.t-appbar-acts')!.getBoundingClientRect();
		return { cut: one.scrollWidth > one.clientWidth, left: Math.round(box.left - back.right), right: Math.round(acts.left - box.right) };
	});

describe('a long title of a sticky AppBar while the page scrolls', () => {
	for (const [width, title, buttons, cut] of [
		[390, 'Elementos', ALL, false],
		[390, MEDIUM, ['Más opciones'], false],
		[390, LONG, ['Más opciones'], true],
		[320, 'Elementos por entregar', ['Más opciones'], false],
		[320, LONG, ['Más opciones'], true]
	] as const) {
		it(`shows «${title}» at ${width} ${buttons.length === 2 ? 'next to the two actions' : cut ? 'cut, once the actions are in the menu' : 'whole, with the actions in the menu'}`, async () => {
			const page = await open(title, '2', width);
			try {
				expect(await seen(page)).toEqual(ALL);
				await scroll(page, 500);
				await expect.poll(() => seen(page)).toEqual(buttons);
				await page.settled();
				const now = await name(page);
				expect(now.cut).toBe(cut);
				expect(Math.min(now.left, now.right)).toBeGreaterThanOrEqual(8);
				expect((await page.style(NAME, ['textOverflow'])).textOverflow).toBe('ellipsis');
				await scroll(page, 0);
				await expect.poll(() => seen(page)).toEqual(ALL);
			} finally {
				await page.close();
			}
		});
	}

	for (const [width, title, acts, gathers, cut] of [
		[390, 'Hoy', '3', false, false],
		[390, 'Elementos', '3', true, false],
		[390, 'Elementos', '5', true, false],
		[320, 'Hoy', '3', true, false],
		[320, LONG, '3', true, true],
		[320, LONG, '5', true, true]
	] as const) {
		it(`${gathers ? 'gathers' : 'keeps in view'} ${acts} actions next to «${title}» at ${width}, and shows them again at the top`, async () => {
			const page = await open(title, acts, width);
			const top = [...ALL, acts === '3' ? 'Compartir' : 'Más opciones'];
			const out = () => page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth);
			try {
				expect(await seen(page)).toEqual(top);
				expect(await out()).toBe(0);
				await scroll(page, 500);
				await expect.poll(() => seen(page)).toEqual(gathers ? ['Más opciones'] : top);
				await page.settled();
				const now = await name(page);
				expect(now.cut).toBe(cut);
				expect(Math.min(now.left, now.right)).toBeGreaterThanOrEqual(8);
				expect(await out()).toBe(0);
				await scroll(page, 0);
				await expect.poll(() => seen(page)).toEqual(top);
			} finally {
				await page.close();
			}
		});
	}

	it('gathers every action in the menu, in order, and each one does the same', async () => {
		const page = await open(MEDIUM, '3');
		try {
			await scroll(page, 500);
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await page.settled();
			await page.raw.getByRole('button', MORE).click();
			expect(await page.raw.getByRole('menuitem').allTextContents()).toEqual([...ALL, 'Compartir']);
			await page.raw.getByRole('menuitem', { name: 'Crear elemento' }).click();
			await expect.poll(() => page.attribute('.telar', 'data-done')).toBe('Crear elemento.');
		} finally {
			await page.close();
		}
	});

	it('leaves in view the only action of a screen', async () => {
		const page = await open(LONG, '1');
		try {
			await scroll(page, 500);
			await page.settled();
			expect(await seen(page)).toEqual(['Crear elemento']);
			expect((await name(page)).cut).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('gives the focus to the menu when the button that had it goes there, and back with the actions', async () => {
		const page = await open(MEDIUM);
		try {
			await page.raw.getByRole('button', { name: 'Crear elemento' }).focus();
			const focused = () => page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'));
			await scroll(page, 500);
			await expect.poll(focused).toBe('Más opciones');
			expect(await page.evaluate<number>('scrollY')).toBe(500);
			await scroll(page, 0);
			await expect.poll(focused).toBe('Crear elemento');
		} finally {
			await page.close();
		}
	});

	it('does not change what is in an open menu: it waits until it closes', async () => {
		const page = await open(MEDIUM, '3');
		try {
			await scroll(page, 500);
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await page.settled();
			await page.raw.getByRole('button', MORE).click();
			await page.settled();
			// The page moves and no person moved it
			await scroll(page, 0);
			expect(await page.raw.getByRole('menuitem').allTextContents()).toEqual([...ALL, 'Compartir']);
			await page.raw.keyboard.press('Escape');
			await expect.poll(() => seen(page)).toEqual([...ALL, 'Compartir']);
		} finally {
			await page.close();
		}
	});

	it('follows a title and actions that change while the page is scrolled', async () => {
		const page = await open('Elementos');
		const change = (next: Record<string, string>) => page.raw.evaluate((next) => (window as unknown as { change(next: object): void }).change(next), next);
		try {
			await scroll(page, 500);
			expect(await seen(page)).toEqual(ALL);
			await change({ title: MEDIUM });
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await change({ acts: '1' });
			await expect.poll(() => seen(page)).toEqual(['Crear elemento']);
			await change({ acts: '3' });
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await change({ title: 'Hoy' });
			await expect.poll(() => seen(page)).toEqual([...ALL, 'Compartir']);
			await change({ acts: '4' });
			await expect.poll(() => seen(page)).toEqual([...ALL, 'Más opciones']);
			// It stops being sticky, and is sticky again, wherever the page is
			await change({ sticky: '' });
			await expect.poll(async () => (await page.rect('.t-appbar-back a')).top).toBeLessThan(0);
			await change({ sticky: 'yes' });
			await expect.poll(async () => (await page.rect('.t-appbar-back a')).top).toBe(20);
		} finally {
			await page.close();
		}
	});

	it('gathers nothing on a computer, where the first two are written', async () => {
		const page = await open(LONG, '3', 1024, { touch: false });
		try {
			await scroll(page, 500);
			await page.settled();
			expect(await seen(page)).toEqual(['Buscar', 'Crear elemento', 'Más opciones']);
			await page.raw.setViewportSize({ width: 390, height: 844 });
			await scroll(page, 500);
			await expect.poll(() => seen(page)).toEqual(['Más opciones']);
			await page.raw.setViewportSize({ width: 1024, height: 844 });
			await expect.poll(() => seen(page)).toEqual(['Buscar', 'Crear elemento', 'Más opciones']);
		} finally {
			await page.close();
		}
	});
});
