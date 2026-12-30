import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

/** Runs in the page: where the dialog is in the window, and what its zones hold in it, in whole pixels. */
const places = () => {
	const dialog = document.querySelector<HTMLElement>('.t-dialog--zones')!;
	const from = dialog.getBoundingClientRect();
	const place = (node?: Element | null) => {
		if (!node) return undefined;
		const box = node.getBoundingClientRect();
		return { left: Math.round(box.left - from.left), right: Math.round(from.right - box.right), top: Math.round(box.top - from.top), bottom: Math.round(from.bottom - box.bottom), width: Math.round(box.width), height: Math.round(box.height) };
	};
	const body = dialog.querySelector<HTMLElement>('.t-dialog-body')!;
	return {
		dialog: { left: Math.round(from.left), top: Math.round(from.top), width: Math.round(from.width), height: Math.round(from.height) },
		title: place(dialog.querySelector('h2')),
		first: place(body.firstElementChild)!,
		last: place(body.lastElementChild)!,
		button: place(dialog.querySelector('.t-dialog-foot .t-btn:last-child')),
		scrolls: body.scrollHeight > body.clientHeight
	};
};

async function read(width: number, height: number, props: Record<string, string> = {}) {
	const page = await openFixture('DialogZonesFixture', { width, height, props });
	try {
		return await page.evaluate(places);
	} finally {
		await page.close();
	}
}

describe('the box of a dialog with zones', () => {
	it.each([
		[1280, 424, 432],
		[834, 201, 432],
		[390, 24, 342],
		[320, 24, 272]
	])('at %s is centered, up to 432 wide and 24 from the sides of the window', async (width, left, outer) => {
		const { dialog } = await read(width, 800);
		expect([dialog.left, dialog.width]).toEqual([left, outer]);
		expect(Math.abs(dialog.top * 2 + dialog.height - 800)).toBeLessThanOrEqual(2);
	});

	it('has its zones 24 inside, with 16 between them, and what they hold where the product put it', async () => {
		const { title, first, last, button } = await read(1280, 800);
		expect([title!.left, title!.right, title!.top]).toEqual([24, 24, 24]);
		expect([first.left, first.top]).toEqual([24, title!.top + 28 + 16]);
		// Neither a gap between what the content holds nor a place for the button: those are of the product
		expect(last.top - first.top).toBe(3 * first.height);
		expect([button!.left, button!.bottom, last.bottom - (button!.bottom + 40)]).toEqual([24, 24, 16]);
	});

	it('gives a title of the head the voice of a title, and any style of the product wins over it', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 800 });
		try {
			const voice = () => page.style('.t-dialog-head h2', ['fontSize', 'lineHeight', 'fontWeight', 'marginTop', 'fontFamily']);
			expect(await voice()).toMatchObject({ fontSize: '22px', lineHeight: '28px', fontWeight: '400', marginTop: '0px', fontFamily: expect.stringContaining('Plex Serif') });
			await page.raw.addStyleTag({ content: 'h2{font-size:30px}' });
			expect((await voice()).fontSize).toBe('30px');
		} finally {
			await page.close();
		}
	});

	it('writes what the product puts in it with the letter of Telar where the page gives none, and the product can choose another', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 800 });
		try {
			const voice = () => page.style('.t-dialog-body > p', ['fontFamily', 'fontSize', 'lineHeight']);
			expect(await voice()).toEqual({ fontFamily: expect.stringContaining('Plex Sans'), fontSize: '16px', lineHeight: '24px' });
			await page.raw.addStyleTag({ content: 'p{font:13px/18px monospace}' });
			expect(await voice()).toEqual({ fontFamily: 'monospace', fontSize: '13px', lineHeight: '18px' });
		} finally {
			await page.close();
		}
	});

	it('gives a decision pair the whole width of the foot', async () => {
		const { dialog, last, button } = await read(1280, 800, { foot: 'decide' });
		expect([button!.width, button!.right, button!.bottom]).toEqual([(dialog.width - 56) / 2, 24, 24]);
		expect(last.bottom - (button!.bottom + 40)).toBe(16);
	});

	it('leaves no room for a head it does not have', async () => {
		expect((await read(1280, 800, { head: 'none' })).first.top).toBe(24);
	});

	it('leaves no room for a foot it does not have', async () => {
		const { last } = await read(1280, 800, { foot: 'none' });
		expect(last.bottom).toBe(24);
	});

	it.each([[1280, 600], [834, 1112], [390, 600], [320, 480]])('taller than a window of %s × %s scrolls its content, with its head and its foot still', async (width, height) => {
		const page = await openFixture('DialogZonesFixture', { width, height, props: { lines: '80' } });
		try {
			const before = await page.evaluate(places);
			expect([before.dialog.top, before.dialog.height, before.scrolls]).toEqual([24, height - 48, true]);
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			const after = await page.evaluate(places);
			expect([after.dialog, after.title, after.button]).toEqual([before.dialog, before.title, before.button]);
			expect(after.last.bottom).toBe(after.button!.bottom + (width < 1024 ? 48 : 40) + 16);
			expect(after.first.top).toBeLessThan(0);
		} finally {
			await page.close();
		}
	});

	it.each([[1280, 600], [834, 1112], [320, 480]])('taller than a window of %s × %s and with no foot scrolls to its bottom edge, inside its round corners', async (width, height) => {
		const page = await openFixture('DialogZonesFixture', { width, height, props: { lines: '80', foot: 'none' } });
		try {
			const edges = () =>
				page.evaluate(() => {
					const [dialog, body] = ['.t-dialog--zones', '.t-dialog-body'].map((one) => document.querySelector(one)!.getBoundingClientRect());
					const inside = (x: number, y: number) => !!document.elementFromPoint(x, y)?.closest('.t-dialog--zones');
					return {
						box: [dialog.top, dialog.height, dialog.bottom - body.bottom, body.left - dialog.left].map(Math.round),
						corners: [inside(dialog.left + 3, dialog.bottom - 3), inside(dialog.right - 3, dialog.bottom - 3)],
						middle: inside(dialog.left + dialog.width / 2, dialog.bottom - 3)
					};
				});
			const still = { box: [24, height - 48, 0, 0], corners: [false, false], middle: true };
			const before = await page.evaluate(places);
			expect(before.scrolls).toBe(true);
			expect(await edges()).toEqual(still);
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			const after = await page.evaluate(places);
			expect([after.title, after.last.bottom]).toEqual([before.title, 24]);
			expect(after.first.top).toBeLessThan(0);
			expect(await edges()).toEqual(still);
		} finally {
			await page.close();
		}
	});

	it('taller than the window and with no head scrolls to its top edge, inside its round corners', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 600, props: { lines: '80', head: 'none' } });
		try {
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 40));
			const found = await page.evaluate(() => {
				const [dialog, body] = ['.t-dialog--zones', '.t-dialog-body'].map((one) => document.querySelector(one)!.getBoundingClientRect());
				const inside = (x: number, y: number) => !!document.elementFromPoint(x, y)?.closest('.t-dialog--zones');
				return [Math.round(body.top - dialog.top), inside(dialog.left + 3, dialog.top + 3), inside(dialog.right - 3, dialog.top + 3), inside(dialog.left + dialog.width / 2, dialog.top + 3)];
			});
			expect(found).toEqual([0, false, false, true]);
		} finally {
			await page.close();
		}
	});

	it('scrolls a piece that cuts what it holds instead of squeezing it', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 600, props: { lines: '80', cut: 'yes' } });
		try {
			expect((await page.rect('#cut')).height).toBe(120);
		} finally {
			await page.close();
		}
	});

	it('breaks a long word of its title inside it', async () => {
		const { title, dialog } = await read(320, 800, { title: 'Supercalifragilisticoespialidosamente' });
		expect([title!.right, dialog.width]).toEqual([24, 272]);
		const page = await openFixture('DialogZonesFixture', { width: 320, height: 800, props: { title: 'Supercalifragilisticoespialidosamente' } });
		try {
			expect(await page.raw.locator('.t-dialog-head h2').evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('breaks a long word of its content and its foot inside it, and no button', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 320, height: 800, props: { word: 'Supercalifragilisticoespialidosamente' } });
		try {
			const over = await page.evaluate(() => {
				const right = document.querySelector('.t-dialog--zones')!.getBoundingClientRect().right - 24;
				const text = (query: string) => {
					const range = document.createRange();
					range.selectNodeContents(document.querySelector(query)!);
					return range.getBoundingClientRect().right <= right + 0.5;
				};
				const body = document.querySelector('.t-dialog-body')!;
				return { word: text('#word'), cell: text('#cell'), foot: text('#footword'), sideways: body.scrollWidth > body.clientWidth };
			});
			expect(over).toEqual({ word: true, cell: true, foot: true, sideways: false });
			expect(await page.raw.locator('#row .t-btn').evaluateAll((all) => all.map((one) => { const range = document.createRange(); range.selectNodeContents(one); return range.getClientRects().length; }))).toEqual([1, 1]);
		} finally {
			await page.close();
		}
	});

	it('moves a control the product places in its content along with it', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 600, props: { lines: '80', placed: 'yes' } });
		try {
			const before = await page.rect('#placed');
			expect(Math.round(before.top - (await page.rect('.t-dialog-body')).top)).toBe(40);
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 30));
			expect(Math.round(before.top - (await page.rect('#placed')).top)).toBe(30);
		} finally {
			await page.close();
		}
	});

	it('leaves what the product writes in it with its own voice, and a question in it with the one of a question', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 800, props: { asks: 'yes' } });
		try {
			const voice = (selector: string) => page.style(selector, ['fontSize', 'textAlign', 'marginBottom', 'color']);
			const own = await voice('.t-dialog-body > p');
			expect(own).toMatchObject({ textAlign: 'start', marginBottom: '0px' });
			expect(own.color).toBe((await voice('.telar')).color);
			expect(await voice('#question > p')).toMatchObject({ fontSize: '15px', textAlign: 'center', marginBottom: '16px' });
			expect((await voice('#question > h4')).fontSize).toBe('22px');
			expect((await voice('#own')).fontSize).toBe('16px');
		} finally {
			await page.close();
		}
	});

	it('keep whole the word of a button beside a long title', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 800 });
		try {
			const lines = await page.evaluate(() => {
				const head = document.querySelector('.t-dialog-head')!;
				head.innerHTML = '<div style="display:flex"><h2></h2><button type="button" style="font:inherit">Cerrar</button><a class="t-btn t-btn--text" href="#a">Editar</a></div>';
				head.querySelector('h2')!.textContent = 'Un título todavía más largo que un diálogo, que no cabe en una sola línea junto a sus dos botones y sigue';
				return [...head.querySelectorAll('button, a')].map((one) => {
					const range = document.createRange();
					range.selectNodeContents(one);
					return range.getClientRects().length;
				});
			});
			expect(lines).toEqual([1, 1]);
		} finally {
			await page.close();
		}
	});

	it('still break a word of a button that is longer than the dialog', async () => {
		const page = await openFixture('DialogZonesFixture', { width: 1280, height: 800 });
		try {
			const over = await page.raw.evaluate((word) => {
				document.querySelector('.t-dialog-foot')!.innerHTML = `<button type="button">${word}</button>`;
				const foot = document.querySelector('.t-dialog-foot')!;
				return foot.scrollWidth - foot.clientWidth;
			}, 'Supercalifragilisticoespialidosamente'.repeat(3));
			expect(over).toBe(0);
		} finally {
			await page.close();
		}
	});
});
