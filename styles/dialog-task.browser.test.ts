import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../tests/browser/harness';

afterAll(closeHarness);

/** Runs in the page: where the dialog is in the window, and its zones and buttons in it, in whole pixels. */
const places = () => {
	const dialog = document.querySelector<HTMLElement>('.t-dialog--task')!;
	const from = dialog.getBoundingClientRect();
	const place = (node: Element) => {
		const box = node.getBoundingClientRect();
		return { left: Math.round(box.left - from.left), right: Math.round(from.right - box.right), top: Math.round(box.top - from.top), bottom: Math.round(from.bottom - box.bottom), width: Math.round(box.width) };
	};
	const body = dialog.querySelector<HTMLElement>('.t-dialog-body')!;
	return {
		dialog: { left: Math.round(from.left), top: Math.round(from.top), width: Math.round(from.width), height: Math.round(from.height) },
		title: place(dialog.querySelector('h4')!),
		close: place(dialog.querySelector('.t-iconbtn')!),
		first: place(body.firstElementChild!),
		last: place(body.lastElementChild!),
		buttons: [...dialog.querySelectorAll('.t-dialog-foot .t-btn')].map(place),
		scrolls: body.scrollHeight > body.clientHeight
	};
};

async function read(width: number, height: number, props: Record<string, string> = {}) {
	const page = await openFixture('DialogTaskBoxFixture', { width, height, props });
	try {
		return await page.evaluate(places);
	} finally {
		await page.close();
	}
}

describe('the box of a dialog that holds a task', () => {
	it.each([
		[1280, 360, 560],
		[834, 137, 560],
		[390, 24, 342],
		[320, 24, 272]
	])('at %s is centered, up to 560 wide and 24 from the sides of the window', async (width, left, outer) => {
		const { dialog } = await read(width, 800);
		expect([dialog.left, dialog.width]).toEqual([left, outer]);
		expect(Math.abs(dialog.top * 2 + dialog.height - 800)).toBeLessThanOrEqual(2);
	});

	it('has its title at the left and its close at the right, 24 inside, with 16 between its zones', async () => {
		const { title, close, first, last, buttons } = await read(1280, 800);
		expect([title.left, title.top, close.right]).toEqual([24, 24, 24]);
		// In the line of the title: 44 beside 28
		expect(close.top).toBe(16);
		expect(first.left).toBe(24);
		expect(first.top - (title.top + 28)).toBe(16);
		const foot = buttons[0];
		expect(foot.bottom).toBe(24);
		expect(last.bottom - (foot.bottom + 48)).toBe(16);
	});

	it('puts its buttons at the right, 8 apart, in their order', async () => {
		const { buttons } = await read(1280, 800, { foot: 'three' });
		expect(buttons.at(-1)!.right).toBe(24);
		expect(buttons.map((one) => one.top)).toEqual([buttons[0].top, buttons[0].top, buttons[0].top]);
		expect(buttons.slice(1).map((one, at) => one.left - buttons[at].left - buttons[at].width)).toEqual([8, 8]);
	});

	it('takes the buttons that do not fit to another line, whole, while nobody says to stack them', async () => {
		const { dialog, buttons } = await read(320, 800, { foot: 'three' });
		expect(new Set(buttons.map((one) => one.top)).size).toBeGreaterThan(1);
		for (const one of buttons) expect(one.left >= 24 && one.left + one.width <= dialog.width - 24).toBe(true);
	});

	it.each([[1280, 'pair'], [320, 'three']])('stacks its buttons at the full width with its modifier, 8 apart and the last one on top, at %s', async (width, foot) => {
		const { dialog, last, buttons } = await read(width, 800, { foot, stack: 'yes' });
		for (const one of buttons) expect([one.left, one.width]).toEqual([24, dialog.width - 48]);
		const down = [...buttons].reverse();
		expect(down.map((one) => one.top - down[0].top)).toEqual(down.map((_, at) => at * 56));
		expect(down.at(-1)!.bottom).toBe(24);
		expect(last.bottom - (down[0].bottom + 48)).toBe(16);
	});

	it('gives a decision pair the whole width of the foot', async () => {
		const { dialog, last, buttons } = await read(1280, 800, { foot: 'decide' });
		expect(buttons.map((one) => one.width)).toEqual([(dialog.width - 56) / 2, (dialog.width - 56) / 2]);
		expect(buttons[0].bottom).toBe(24);
		expect(last.bottom - (buttons[0].bottom + 48)).toBe(16);
	});

	it('leaves no room for a foot it does not have', async () => {
		const { last } = await read(1280, 800, { foot: 'none' });
		expect(last.bottom).toBe(24);
	});

	it.each([[1280, 600], [834, 1112], [390, 600], [320, 480]])('taller than a window of %s × %s scrolls its content, with its head and its foot still', async (width, height) => {
		const page = await openFixture('DialogTaskBoxFixture', { width, height, props: { lines: '40' } });
		try {
			const before = await page.evaluate(places);
			expect([before.dialog.top, before.dialog.height, before.scrolls]).toEqual([24, height - 48, true]);
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 1e6));
			const after = await page.evaluate(places);
			expect([after.dialog, after.title, after.close, after.buttons]).toEqual([before.dialog, before.title, before.close, before.buttons]);
			// Over the first line of the foot, which can have two
			expect(after.last.bottom).toBe(Math.max(...after.buttons.map((one) => one.bottom)) + 48 + 16);
			expect(after.first.top).toBeLessThan(0);
		} finally {
			await page.close();
		}
	});

	it.each([[1280, 600], [834, 1112], [320, 480]])('taller than a window of %s × %s and with no foot scrolls to its bottom edge, inside its round corners', async (width, height) => {
		const page = await openFixture('DialogTaskBoxFixture', { width, height, props: { lines: '40', foot: 'none' } });
		try {
			const edges = () =>
				page.evaluate(() => {
					const [dialog, body] = ['.t-dialog--task', '.t-dialog-body'].map((one) => document.querySelector(one)!.getBoundingClientRect());
					const inside = (x: number, y: number) => !!document.elementFromPoint(x, y)?.closest('.t-dialog--task');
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
			expect([after.title, after.close, after.last.bottom]).toEqual([before.title, before.close, 24]);
			expect(after.first.top).toBeLessThan(0);
			expect(await edges()).toEqual(still);
		} finally {
			await page.close();
		}
	});

	it('scrolls a piece that cuts what it holds instead of squeezing it', async () => {
		const page = await openFixture('DialogTaskBoxFixture', { width: 1280, height: 600, props: { lines: '40', cut: 'yes' } });
		try {
			expect((await page.rect('#cut')).height).toBe(120);
		} finally {
			await page.close();
		}
	});

	it('breaks a long word of its title inside it, beside its close', async () => {
		const { title, close, dialog } = await read(320, 800, { title: 'Supercalifragilisticoespialidosamente' });
		expect(title.left + title.width).toBeLessThanOrEqual(close.left);
		expect(close.right).toBe(24);
		expect(dialog.width).toBe(272);
	});

	it('leaves what the product writes in it with its own voice, and a question in it with the one of a question', async () => {
		const page = await openFixture('DialogTaskBoxFixture', { width: 1280, height: 800, props: { asks: 'yes' } });
		try {
			const voice = (selector: string) => page.style(selector, ['fontSize', 'textAlign', 'marginBottom', 'color']);
			const own = await voice('.t-dialog-body > p');
			expect(own).toMatchObject({ textAlign: 'left', marginBottom: '0px' });
			expect(own.color).toBe((await voice('.telar')).color);
			expect(await voice('#question > p')).toMatchObject({ fontSize: '16px', textAlign: 'center', marginBottom: '16px' });
			expect((await voice('#question > h4')).fontSize).toBe('22px');
			expect((await voice('#own')).fontSize).toBe('16px');
		} finally {
			await page.close();
		}
	});
});
