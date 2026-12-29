import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const TITLE = '.t-appbar h1';
const BACK = '.t-appbar-back a';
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
const middle = async (page: FixturePage, selector: string) => {
	const { top, height } = await page.rect(selector);
	return top + height / 2;
};

describe('AppBar on a computer', () => {
	it('puts the way back at the side of the title, which is 32, with the line under the title', async () => {
		const page = await open({ back: 'yes', subtitle: 'Los de hoy', acts: '1' });
		try {
			expect(await page.style(TITLE, ['fontSize', 'lineHeight'])).toEqual({ fontSize: '32px', lineHeight: '40px' });
			const [head, back, title, line] = [await page.rect('.t-appbar'), await page.rect(BACK), await page.rect(TITLE), await page.rect('.t-appbar p')];
			expect([back.left - head.left, back.width, back.height]).toEqual([0, 44, 44]);
			expect(title.left - back.right).toBe(12);
			expect(await middle(page, BACK)).toBe(await middle(page, TITLE));
			expect([line.left - title.left, line.top - title.bottom]).toEqual([0, 4]);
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

	for (const [acts, before] of [
		[1, []],
		[2, ['Buscar']],
		[3, ['Más opciones']]
	] as const) {
		it(`writes the main one of ${acts} at the end of the line${before.length ? `, after «${before[0]}» as an icon` : ''}`, async () => {
			const page = await open({ back: 'yes', acts: String(acts) });
			try {
				expect(await seen(page)).toEqual([...before.map((name) => ({ name, written: false, width: 44, height: 44 })), { name: 'Crear elemento', written: true, width: 0, height: 40 }]);
				const [head, main] = [await page.rect('.t-appbar'), await page.rect('.t-appbar-acts > .t-btn')];
				expect(main.right).toBe(head.right);
				expect(await middle(page, '.t-appbar-acts > .t-btn')).toBe(await middle(page, TITLE));
				// It is heard once, whatever draws it on a phone
				expect(await page.raw.getByRole('button', { name: 'Crear elemento' }).count()).toBe(1);
				await page.raw.getByRole('button', { name: 'Crear elemento' }).click();
				expect(await page.attribute('.telar', 'data-done')).toBe('Crear elemento.');
				if (acts === 3) {
					await page.raw.getByRole('button', { name: 'Más opciones' }).click();
					expect(await page.raw.getByRole('menuitem').allTextContents()).toEqual(['Buscar', 'Compartir']);
				}
			} finally {
				await page.close();
			}
		});
	}

	it('keeps a long title clear of the buttons, and changes form at 1024 with no reload', async () => {
		const page = await open({ back: 'yes', acts: '3', title: 'Elementos por entregar en el centro de la ciudad antes del fin de semana y los que quedaron de la semana pasada' }, 1024);
		try {
			const [title, acts] = [await page.rect(TITLE), await page.rect('.t-appbar-acts')];
			expect(title.height).toBeGreaterThanOrEqual(80);
			expect(acts.left - title.right).toBeGreaterThanOrEqual(12);
			expect(await middle(page, BACK)).toBe(title.top + 20);
			await page.raw.setViewportSize({ width: 1023, height: 800 });
			expect(await page.style(TITLE, ['fontSize'])).toEqual({ fontSize: '28px' });
			expect((await seen(page)).map((one) => [one.name, one.written])).toEqual([['Crear elemento', false], ['Más opciones', false]]);
			expect((await page.rect(TITLE)).top - (await page.rect(BACK)).bottom).toBe(12);
		} finally {
			await page.close();
		}
	});

	it('keeps the form of a phone in a tab screen, which is one at any width', async () => {
		const page = await open({ back: 'yes', acts: '3', screen: 'yes' });
		try {
			expect(await page.style(TITLE, ['fontSize'])).toEqual({ fontSize: '28px' });
			expect((await page.rect(TITLE)).top - (await page.rect(BACK)).bottom).toBe(12);
			expect((await seen(page)).map((one) => [one.name, one.written])).toEqual([['Crear elemento', false], ['Más opciones', false]]);
			expect((await page.rect('.t-headpill')).width).toBe(96);
		} finally {
			await page.close();
		}
	});
});
