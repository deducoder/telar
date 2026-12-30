import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const TITLE = '.t-appbar h1';
const BACK = '.t-appbar-from';
/** The way back of a phone. */
const ARROW = '.t-appbar-back .t-iconbtn';
const open = (props: Record<string, string>, width = 1280) => openFixture('AppBarFixture', { width, height: 800, props });
/** What is seen at the end of the line: its name, whether it is written, its width and its height. */
const seen = (page: FixturePage) =>
	page.raw.evaluate(() =>
		[...document.querySelectorAll<HTMLElement>('.t-appbar-acts :is(button,a):not([role="menuitem"])')]
			.filter((one) => one.checkVisibility({ visibilityProperty: true }))
			.map((one) => {
				const { width, height } = one.getBoundingClientRect();
				const written = !!one.textContent!.trim();
				return { name: one.getAttribute('aria-label') ?? one.textContent!.trim(), written, width: written ? 0 : width, height };
			})
	);

describe('AppBar on a computer', () => {
	it('writes the way back over the title, which is 24, with the line under it', async () => {
		const page = await open({ back: 'yes', named: 'Inicio', subtitle: 'Los de hoy', acts: '1' });
		try {
			expect(await page.style(TITLE, ['fontSize', 'lineHeight'])).toEqual({ fontSize: '24px', lineHeight: '32px' });
			const [head, back, title, line] = [await page.rect('.t-appbar'), await page.rect(BACK), await page.rect(TITLE), await page.rect('.t-appbar p')];
			expect([back.left - head.left, back.top - head.top, back.height]).toEqual([0, 0, 32]);
			expect([title.left - head.left, title.top - back.bottom]).toEqual([0, 0]);
			expect([line.left - title.left, line.top - title.bottom]).toEqual([0, 2]);
			// One link is heard, with all it says, and the eyes read only the place
			const link = page.raw.getByRole('link', { name: 'Regresar a Inicio' });
			expect([await link.count(), await link.innerText(), await link.getAttribute('href')]).toEqual([1, 'Inicio', '#origen']);
		} finally {
			await page.close();
		}
	});

	it('reads all the way back when its place has no name', async () => {
		const page = await open({ back: 'yes' });
		try {
			expect(await page.raw.locator(BACK).innerText()).toBe('Regresar a Inicio');
		} finally {
			await page.close();
		}
	});

	it('starts the title at the edge when there is no way back', async () => {
		const page = await open({ acts: '1' });
		try {
			expect((await page.rect(TITLE)).left).toBe((await page.rect('.t-appbar')).left);
		} finally {
			await page.close();
		}
	});

	for (const [acts, names] of [
		[1, ['Crear elemento']],
		[2, ['Buscar', 'Crear elemento']],
		[3, ['Buscar', 'Crear elemento']],
		[5, ['Buscar', 'Crear elemento']]
	] as const) {
		it(`writes ${names.length} of ${acts} at the end of the line, the main one after${acts > 2 ? ', and the others in a menu that ends the line' : ''}`, async () => {
			const page = await open({ back: 'yes', acts: String(acts) });
			try {
				expect(await seen(page)).toEqual([...names.map((name) => ({ name, written: true, width: 0, height: 32 })), ...(acts > 2 ? [{ name: 'Más opciones', written: false, width: 32, height: 32 }] : [])]);
				const [head, main] = [await page.rect('.t-appbar'), await page.rect('.t-appbar-acts > :last-child')];
				expect([main.right, main.top]).toEqual([head.right, head.top]);
				// It is heard once, whatever draws it on a phone
				for (const name of names) expect(await page.raw.getByRole('button', { name }).count()).toBe(1);
				await page.raw.getByRole('button', { name: 'Crear elemento' }).click();
				expect(await page.attribute('.telar', 'data-done')).toBe('Crear elemento.');
				const more = page.raw.getByRole('button', { name: 'Más opciones' });
				expect(await more.count()).toBe(acts > 2 ? 1 : 0);
				if (acts > 2) {
					await more.click();
					expect(await page.raw.getByRole('menuitem').allTextContents()).toEqual(['Compartir', 'Ayuda', 'Ajustes'].slice(0, acts - 2));
				}
			} finally {
				await page.close();
			}
		});
	}

	it('gives the buttons of the product the same size', async () => {
		const page = await open({ own: 'yes' });
		try {
			expect(await seen(page)).toEqual([{ name: 'Crear', written: true, width: 0, height: 32 }]);
			expect((await page.rect('.t-appbar')).height).toBe(32);
		} finally {
			await page.close();
		}
	});

	it('keeps its buttons as tall as a finger needs on a wide screen that is touched', async () => {
		const page = await openFixture('AppBarFixture', { width: 1280, height: 800, touch: true, props: { back: 'yes', acts: '3' } });
		try {
			for (const one of await seen(page)) expect(one.height).toBe(44);
			expect((await page.rect(BACK)).height).toBe(44);
			expect((await page.raw.getByRole('button', { name: 'Más opciones' }).boundingBox())!.height).toBe(44);
		} finally {
			await page.close();
		}
	});

	it('keeps a long title clear of the buttons, and changes form at 1024 with no reload', async () => {
		const page = await open({ back: 'yes', acts: '3', title: 'Elementos por entregar en el centro de la ciudad antes del fin de semana y los que quedaron de la semana pasada' }, 1024);
		try {
			const [title, acts] = [await page.rect(TITLE), await page.rect('.t-appbar-acts')];
			expect(title.height).toBeGreaterThanOrEqual(64);
			expect(title.top).toBeGreaterThanOrEqual(acts.bottom);
			await page.raw.setViewportSize({ width: 1023, height: 800 });
			expect(await page.style(TITLE, ['fontSize'])).toEqual({ fontSize: '28px' });
			expect((await seen(page)).map((one) => [one.name, one.written])).toEqual([['Crear elemento', false], ['Buscar', false], ['Compartir', false]]);
			expect((await page.rect(TITLE)).top - (await page.rect(ARROW)).bottom).toBe(12);
		} finally {
			await page.close();
		}
	});

	it('keeps the title in the line of the buttons when a word does not fit beside them', async () => {
		const page = await open({ acts: '3', title: 'Reprogramaciones' });
		try {
			await page.raw.evaluate(() => void (document.querySelector<HTMLElement>('#page')!.style.width = '330px'));
			await expect.poll(() => page.raw.locator('.t-appbar--under').count()).toBe(1);
			expect((await page.rect(TITLE)).top).toBeLessThan((await page.rect('.t-appbar-acts')).bottom);
		} finally {
			await page.close();
		}
	});

	it('keeps the form of a phone in a tab screen, which is one at any width', async () => {
		const page = await open({ back: 'yes', acts: '3', screen: 'yes' });
		try {
			expect(await page.style(TITLE, ['fontSize'])).toEqual({ fontSize: '28px' });
			expect((await page.rect(TITLE)).top - (await page.rect(ARROW)).bottom).toBe(12);
			expect((await seen(page)).map((one) => [one.name, one.written])).toEqual([['Crear elemento', false], ['Buscar', false], ['Compartir', false]]);
			expect((await page.rect('.t-headpill')).width).toBe(136);
		} finally {
			await page.close();
		}
	});

	for (const width of [390, 1280]) {
		it(`says the state of what it shows ${width < 1024 ? 'under' : 'beside'} the title, out of its name, at ${width}`, async () => {
			const page = await open({ back: 'yes', status: 'Nuevo', subtitle: 'Hoy a las 10:24', acts: '3' }, width);
			try {
				const [title, mark] = [await page.rect(TITLE), await page.rect('.t-appbar-title .t-badge')];
				const text = await page.rect('.t-appbar-title > p');
				if (width < 1024) expect([mark.left - title.left, mark.top - title.bottom, text.top - mark.bottom, mark.height]).toEqual([0, 4, 8, 24]);
				else {
					expect(mark.left - title.right).toBe(8);
					expect(mark.top + mark.height / 2).toBe(title.top + title.height / 2);
				}
				expect(await page.raw.getByRole('heading', { name: 'Elementos', exact: true }).count()).toBe(1);
				expect(await page.raw.getByText('Nuevo').count()).toBe(1);
			} finally {
				await page.close();
			}
		});
	}
});
