import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { Page } from 'playwright';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const NOW = '.t-appbar-now';
const open = (props: Record<string, string> = {}, width = 1280, reducedMotion = true, prepare?: (page: Page) => Promise<void>) => openFixture('AppBarFixture', { width, height: 800, reducedMotion, prepare, props: { sticky: 'yes', back: 'yes', named: 'Inicio', status: 'Nuevo', acts: '3', lines: '40', ...props } });
async function scroll(page: FixturePage, top: number, box = '') {
	await page.raw.evaluate(([top, box]) => (box ? document.querySelector(box as string)! : document.scrollingElement!).scrollTo(0, top as number), [top, box] as const);
	await page.settled();
}
/** What is seen in the line that stays, from left to right. */
const line = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.t-appbar-row :is(a,button,.t-appbar-name,.t-badge):not([role="menuitem"])')]
			.filter((one) => one.checkVisibility({ visibilityProperty: true }))
			// A badge in the line is only its symbol, whatever its text is
			.map((one) => ({ text: one.matches('.t-badge') ? 'symbol' : one.textContent!.trim() || one.getAttribute('aria-label'), left: one.getBoundingClientRect().left }))
			.sort((a, b) => a.left - b.left)
			.map(({ text }) => text)
	);

describe('a sticky AppBar on a computer', () => {
	it.each([['', 20], ['yes', 20]] as const)('keeps the place, the name, the state and the actions in one line when the title goes%s', async (box, rest) => {
		const page = await open({ box });
		const by = box ? '#page' : '';
		try {
			expect(await line(page)).toEqual(['Inicio', 'Buscar', 'Crear elemento', 'Más opciones']);
			const before = [await page.rect('.t-appbar-from'), await page.rect('.t-appbar-acts')];
			expect(before[0].top).toBe(rest);
			await scroll(page, 400, by);
			expect(await line(page)).toEqual(['Inicio', 'symbol', 'Elementos', 'Buscar', 'Crear elemento', 'Más opciones']);
			// What was there has not moved
			expect([await page.rect('.t-appbar-from'), await page.rect('.t-appbar-acts')]).toEqual(before);
			const [from, name] = [await page.rect('.t-appbar-from'), await page.rect('.t-appbar-name')];
			expect(name.top + name.height / 2).toBe(from.top + from.height / 2);
			expect(name.left).toBeGreaterThan(from.right);
			await scroll(page, 0, by);
			expect(await line(page)).toEqual(['Inicio', 'Buscar', 'Crear elemento', 'Más opciones']);
		} finally {
			await page.close();
		}
	});

	it('has a surface with a line under it from side to side, and its buttons keep their look', async () => {
		const page = await open();
		try {
			const look = () => page.style('.t-appbar-acts > .t-btn', ['backgroundColor', 'boxShadow']);
			const before = await look();
			await scroll(page, 400);
			expect(await look()).toEqual(before);
			const hit = (y: number) => page.raw.evaluate((y) => !!document.elementFromPoint(640, y)?.closest('#list'), y);
			// 16 under the buttons is still the line, and what comes after it is the content
			expect([await hit(40), await hit(75)]).toEqual([false, true]);
			const under = await page.raw.evaluate(() => {
				const { opacity, borderBottomWidth, borderBottomStyle, left, right, backgroundColor } = getComputedStyle(document.querySelector('.t-appbar-row')!, '::before');
				return { opacity, borderBottomWidth, borderBottomStyle, left, right, surface: backgroundColor === getComputedStyle(document.querySelector('.telar')!).backgroundColor };
			});
			expect(under).toEqual({ opacity: '1', borderBottomWidth: '1px', borderBottomStyle: 'solid', left: '-16px', right: '-16px', surface: true });
		} finally {
			await page.close();
		}
	});

	it('cuts a long name before the buttons, with the state before it, and says the title once', async () => {
		const page = await open({ title: 'Elementos por entregar en el centro de la ciudad antes del fin de semana y los que quedaron de la semana pasada sin nadie que los lleve a la dirección que cada persona dejó escrita al pedirlos' });
		try {
			await scroll(page, 600);
			const [name, mark, acts] = [await page.rect('.t-appbar-name'), await page.rect(`${NOW} .t-badge`), await page.rect('.t-appbar-acts')];
			expect(await page.raw.locator('.t-appbar-name').evaluate((one) => one.scrollWidth > one.clientWidth)).toBe(true);
			expect(name.left - mark.right).toBe(8);
			expect(acts.left - name.right).toBeGreaterThanOrEqual(12);
			expect(await page.raw.getByRole('heading').count()).toBe(1);
			expect(await page.raw.locator(NOW).getByText('Nuevo').evaluate((one) => !!one.closest('[aria-hidden="true"]'))).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('says the state with only its symbol, in its tone and with no surface, and nothing for one without a symbol', async () => {
		const page = await open();
		const mark = `${NOW} .t-badge`;
		try {
			await scroll(page, 400);
			const [box, symbol, name] = [await page.rect(mark), await page.rect(`${mark} > .t-ico`), await page.rect('.t-appbar-name')];
			expect([box.width, box.height]).toEqual([symbol.width, symbol.height]);
			expect(symbol.top + symbol.height / 2).toBe(name.top + name.height / 2);
			expect(await page.style(mark, ['backgroundColor', 'color'])).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0)', color: (await page.style('.t-appbar-title .t-badge', ['color'])).color });
			// Beside the title it keeps its words, which are the ones that are heard
			expect(await page.raw.locator('.t-appbar-title .t-badge').innerText()).toBe('Nuevo');
		} finally {
			await page.close();
		}
		const plain = await open({ tone: 'yes' });
		try {
			await scroll(plain, 400);
			expect(await line(plain)).toEqual(['Inicio', 'Elementos', 'Buscar', 'Crear elemento', 'Más opciones']);
		} finally {
			await plain.close();
		}
	});

	for (const [width, back] of [[1280, 'yes'], [1280, ''], [390, 'yes'], [390, '']] as const) {
		it(`covers what goes under it as it scrolls, before the page is told, at ${width}${back ? ' with a way back' : ''}`, async () => {
			// A browser scrolls first and says it later: here it never does
			const page = await open({ back }, width, false, async (page) => page.addInitScript(() => window.addEventListener('scroll', (event) => event.stopImmediatePropagation(), true)));
			try {
				const seen = () => page.raw.evaluate(() => [getComputedStyle(document.querySelector('.t-appbar-row')!, '::before'), getComputedStyle(document.querySelector('.t-appbar-name')!)].map((one) => Number(one.opacity)));
				expect(await seen()).toEqual([0, 0]);
				await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 200));
				await expect.poll(async () => (await seen())[0]).toBe(1);
				// On a phone the name waits for the room the buttons leave
				if (width === 1280) expect((await seen())[1]).toBe(1);
				await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 0));
				await expect.poll(seen).toEqual([0, 0]);
			} finally {
				await page.close();
			}
		});
	}

	it('brings the surface little by little, and at once with less motion', async () => {
		for (const less of [false, true]) {
			const page = await open({}, 1280, less);
			try {
				await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 4));
				await expect.poll(() => page.raw.evaluate(() => Number(getComputedStyle(document.querySelector('.t-appbar-row')!, '::before').opacity))).toBe(less ? 1 : 0.5);
			} finally {
				await page.close();
			}
		}
	});

	it('says its animation in parts, as a build joins `animation` with its timeline in one that Chromium does not read', () => {
		const css = readFileSync(new URL('../../../styles/telar.css', import.meta.url), 'utf8');
		const followed = css.match(/\{[^{}]*animation-timeline:scroll\(\)[^{}]*\}/g)!;
		expect(followed).toHaveLength(2);
		for (const rule of followed) expect(rule).not.toMatch(/[;{]animation:/);
	});

	it('is as wide as what its box shows, not as its border or its scroll bar', async () => {
		const page = await open({ box: 'yes' });
		try {
			await page.raw.evaluate(() => (document.querySelector<HTMLElement>('#page')!.style.border = '10px solid'));
			await scroll(page, 400, '#page');
			expect(await page.raw.evaluate(() => document.querySelector('#page')!.scrollWidth - document.querySelector('#page')!.clientWidth)).toBe(0);
			expect(await page.raw.evaluate(() => { const { left, right } = getComputedStyle(document.querySelector('.t-appbar-row')!, '::before'); return [left, right]; })).toEqual(['-16px', '-16px']);
		} finally {
			await page.close();
		}
	});

	it('puts the symbol of the state before the name on a phone, both in the middle, and leaves its room', async () => {
		const page = await open({}, 390);
		try {
			await scroll(page, 400);
			const [mark, name] = [await page.rect(`${NOW} .t-badge`), await page.rect('.t-appbar-name')];
			expect([mark.width, mark.height, name.left - mark.right]).toEqual([16, 16, 8]);
			expect(mark.top + mark.height / 2).toBe(name.top + name.height / 2);
			expect(Math.abs((mark.left + name.right) / 2 - 195)).toBeLessThanOrEqual(0.5);
		} finally {
			await page.close();
		}
	});

	it('has one menu, which stays in its place and does the same in both', async () => {
		const page = await open();
		try {
			const more = page.raw.getByRole('button', { name: 'Más opciones' });
			await more.focus();
			for (const [at, top] of [400, 0].entries()) {
				await scroll(page, top);
				expect(await page.raw.evaluate(() => document.activeElement!.getAttribute('aria-label'))).toBe('Más opciones');
				await more.click();
				await page.raw.getByRole('menuitem', { name: 'Compartir' }).click();
				expect(await page.attribute('.telar', 'data-done')).toBe('Compartir.'.repeat(at + 1));
				await page.settled();
			}
		} finally {
			await page.close();
		}
	});

	it('brings the name in as its title goes, little by little, and at once with less motion', async () => {
		const faint = async (page: FixturePage) => Number((await page.style('.t-appbar-name', ['opacity'])).opacity);
		const page = await open({}, 1280, false);
		try {
			// The surface goes 16 under the buttons, so the title is out of sight with half of it left: the name comes from there on
			await page.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 24));
			await expect.poll(() => faint(page)).toBe(0.5);
		} finally {
			await page.close();
		}
		const still = await open();
		try {
			await still.raw.evaluate(() => document.scrollingElement!.scrollTo(0, 48));
			await expect.poll(() => faint(still)).toBe(1);
			expect(await still.style('.t-appbar-name', ['transitionDuration', 'animationName'])).toEqual({ transitionDuration: '0s', animationName: 'none' });
		} finally {
			await still.close();
		}
	});
});
