import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const DIALOG = '.t-dialog--zones';

async function task(props: Record<string, string> = {}, { width = 1280, height = 800 } = {}): Promise<Page> {
	const page = await openFixture('DialogTaskFixture', { width, height, props });
	page.raw.setDefaultTimeout(5000);
	await page.raw.focus('#open');
	await page.raw.keyboard.press('Enter');
	await page.raw.locator('.t-dialog').waitFor();
	await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
	return page;
}
const focused = (page: Page) => page.raw.evaluate(() => (document.activeElement!.tagName === 'H4' ? document.activeElement!.textContent : document.activeElement!.id));

describe('a Dialog that holds a task', () => {
	it('shows its head, its content and its foot, one under the other', async () => {
		const page = await task();
		try {
			const [head, text, field, foot] = await Promise.all([page.rect(`${DIALOG} h4`), page.rect('#text'), page.rect('#name'), page.rect('.t-dialog-foot button[type="submit"]')]);
			expect(head.bottom).toBeLessThanOrEqual(text.top);
			expect(text.bottom).toBeLessThanOrEqual(field.top);
			expect(field.bottom).toBeLessThanOrEqual(foot.top);
		} finally {
			await page.close();
		}
	});

	it.each([1280, 834, 320])('shows every button of its foot whole, in the order and with the rank the product gave them, at %s', async (width) => {
		const page = await task({ foot: 'three' }, { width });
		try {
			const buttons = await page.raw.locator('.t-dialog-foot button').evaluateAll((all) =>
				all.map((one) => {
					const box = one.getBoundingClientRect();
					const seen = [box.left + 4, box.right - 4].every((x) => one.contains(document.elementFromPoint(x, box.top + box.height / 2)));
					return [one.textContent!.trim(), [...one.classList].filter((name) => name.startsWith('t-btn--')).join(' '), seen];
				})
			);
			expect(buttons).toEqual([['Eliminar', 't-btn--text t-btn--danger', true], ['Duplicar', 't-btn--secondary', true], ['Guardar', 't-btn--primary', true]]);
		} finally {
			await page.close();
		}
	});

	it('leaves no room for a foot it does not have', async () => {
		const page = await task({ foot: 'none' });
		try {
			expect(await page.raw.locator('.t-dialog-foot').count()).toBe(0);
			const [dialog, last] = [await page.rect(DIALOG), await page.rect('.t-dialog-body > :last-child')];
			expect(Math.round(dialog.bottom - last.bottom)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it.each([[1280, 600], [834, 1112], [390, 600], [320, 480]])('scrolls a content taller than a window of %s × %s, with its head and its foot in sight', async (width, height) => {
		const page = await task({ lines: '40' }, { width, height });
		try {
			const still = async () => [await page.rect(`${DIALOG} h4`), await page.rect(`${DIALOG} [aria-label="Cerrar"]`), await page.rect('.t-dialog-foot button[type="submit"]')];
			const before = await still();
			for (const box of before) expect(box.top >= 0 && box.bottom <= height).toBe(true);
			const text = await page.rect('#text');
			await page.raw.mouse.move(width / 2, height / 2);
			await page.raw.mouse.wheel(0, 300);
			await page.raw.waitForFunction(() => document.querySelector('.t-dialog-body')!.scrollTop > 200);
			expect((await page.rect('#text')).top).toBeLessThan(text.top - 200);
			expect(await still()).toEqual(before);
		} finally {
			await page.close();
		}
	});

	it('is told by a screen reader as a dialog with its title, not as an alert', async () => {
		const page = await task();
		try {
			expect(await page.raw.getByRole('dialog', { name: 'Editar sección', exact: true }).count()).toBe(1);
			expect(await page.raw.getByRole('alertdialog').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('shows the head of the product in place of its title, which still names it', async () => {
		const page = await task({ head: 'own' });
		try {
			expect(await page.raw.locator('.t-dialog-head #own-head').isVisible()).toBe(true);
			expect(await page.raw.locator(`${DIALOG} h4`).count()).toBe(0);
			expect(await page.raw.getByRole('dialog', { name: 'Editar sección', exact: true }).count()).toBe(1);
			await page.raw.click('#own-close');
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#closed')).toBe('1');
		} finally {
			await page.close();
		}
	});
});

describe('the width of a Dialog with zones', () => {
	it.each([
		['the one the product chooses', '1024', 1280, 1024],
		['the one of a question when the product chooses none', 'none', 1280, 432],
		['the window less 24 at each side when it is wider than that', '1024', 834, 786],
		['the window less 24 at each side when it is wider than that', '1024', 390, 342]
	])('is %s (%s at %s)', async (_, chosen, width, outer) => {
		const page = await task({ width: chosen, foot: 'three', pickers: 'yes' }, { width });
		try {
			const box = await page.rect(DIALOG);
			expect([Math.round(box.width), Math.round(box.left)]).toEqual([outer, Math.round((width - outer) / 2)]);
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			for (const piece of await page.raw.locator(`${DIALOG} :is(button, input):visible`).all()) {
				const at = (await piece.boundingBox())!;
				if (at.width > 1) expect(at.x >= box.left && at.x + at.width <= box.right).toBe(true);
			}
		} finally {
			await page.close();
		}
	});
});

/** The buttons of the foot as `[name, left, top, width]` in it, in the order of the page, and its own width. */
const foot = (page: Page) =>
	page.raw.evaluate(() => {
		const node = document.querySelector('.t-dialog-foot')!;
		const from = node.getBoundingClientRect();
		const buttons = [...node.querySelectorAll('button')].map((one) => {
			const box = one.getBoundingClientRect();
			return { name: one.textContent!.trim(), left: Math.round(box.left - from.left), right: Math.round(from.right - box.right), top: Math.round(box.top - from.top), width: Math.round(box.width) };
		});
		return { width: Math.round(from.width), buttons };
	});
/** Each at the full width, 8 apart, the last one of the page on top. */
function stacked({ width, buttons }: Awaited<ReturnType<typeof foot>>) {
	expect(buttons.map((one) => [one.left, one.width, one.top])).toEqual(buttons.map((_, at) => [0, width, (buttons.length - 1 - at) * 56]));
}
/** In a line at the right, 8 apart, each with its own width. */
function inLine({ width, buttons }: Awaited<ReturnType<typeof foot>>) {
	expect(buttons.map((one) => one.top)).toEqual(buttons.map(() => 0));
	expect(buttons.at(-1)!.right).toBe(0);
	for (const [at, one] of buttons.slice(1).entries()) expect(Math.abs(one.left - buttons[at].left - buttons[at].width - 8)).toBeLessThanOrEqual(1);
	expect(buttons.reduce((sum, one) => sum + one.width, 0)).toBeLessThan(width - 8 * (buttons.length - 1));
}

describe('the foot of a Dialog that holds a task', () => {
	it.each([['two', 1280], ['two', 390], ['three', 1280], ['save', 320]])('puts its decisions in a line at the right when they fit (%s at %s)', async (which, width) => {
		const page = await task({ foot: which }, { width });
		try {
			inLine(await foot(page));
		} finally {
			await page.close();
		}
	});

	it.each([['long', 320], ['two', 320], ['three', 390], ['three', 320]])('stacks them all when they do not fit, the last one on top (%s at %s)', async (which, width) => {
		const page = await task({ foot: which }, { width });
		try {
			stacked(await foot(page));
		} finally {
			await page.close();
		}
	});

	it('goes back to a line when the window grows, and stacks again when it shrinks', async () => {
		const page = await task({ foot: 'three' }, { width: 1280 });
		try {
			for (const [width, check] of [[390, stacked], [834, inLine], [390, stacked]] as const) {
				await page.raw.setViewportSize({ width, height: 800 });
				await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
				check(await foot(page));
			}
		} finally {
			await page.close();
		}
	});

	it('is arranged again when a decision comes or goes, and when a name changes, without moving the content', async () => {
		const page = await task({ foot: 'two', lines: '40' }, { width: 390, height: 600 });
		const more = () => page.raw.evaluate(() => (document.querySelector<HTMLElement>('#more')!.click(), new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))));
		const name = (text: string) => page.raw.evaluate((text) => {
			document.querySelector('.t-dialog-foot button')!.textContent = text;
			return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
		}, text);
		try {
			inLine(await foot(page));
			await more();
			stacked(await foot(page));
			// At the end of the content, a foot that is measured again does not take it back
			const end = await page.raw.evaluate(() => { const body = document.querySelector('.t-dialog-body')!; body.scrollTop = 1e6; return body.scrollTop; });
			await name('Eliminar elemento');
			stacked(await foot(page));
			expect(await page.raw.evaluate(() => document.querySelector('.t-dialog-body')!.scrollTop)).toBe(end);
			await name('Eliminar');
			await more();
			inLine(await foot(page));
			await name('Eliminar para siempre este elemento');
			stacked(await foot(page));
		} finally {
			await page.close();
		}
	});

	it('is arranged again when its letters arrive', async () => {
		const page = await task({ foot: 'two' }, { width: 390 });
		try {
			inLine(await foot(page));
			await page.raw.addStyleTag({ content: '.t-dialog-foot .t-btn{letter-spacing:8px}' });
			await page.raw.evaluate(() => document.fonts.dispatchEvent(new Event('loadingdone')));
			stacked(await foot(page));
		} finally {
			await page.close();
		}
	});

	it('is drawn stacked from its first frame, and says no error while it is measured', async () => {
		const page = await openFixture('DialogTaskFixture', { width: 390, height: 800, props: { foot: 'three' } });
		try {
			const frames = await page.raw.evaluate(async () => {
				const errors: string[] = [];
				window.addEventListener('error', (event) => errors.push(event.message));
				const tops: number[] = [];
				document.querySelector<HTMLElement>('#open')!.click();
				for (let i = 0; i < 40; i++) {
					// After the observers of the frame: what it paints
					await new Promise<void>((done) => requestAnimationFrame(() => { const channel = new MessageChannel(); channel.port1.onmessage = () => done(); channel.port2.postMessage(0); }));
					const buttons = [...document.querySelectorAll<HTMLElement>('.t-dialog-foot button')];
					if (buttons.length) tops.push(new Set(buttons.map((one) => one.offsetWidth)).size * 10 + new Set(buttons.map((one) => one.offsetTop)).size);
				}
				return { tops: [...new Set(tops)], errors };
			});
			expect(frames).toEqual({ tops: [13], errors: [] });
		} finally {
			await page.close();
		}
	});

	it.each([['three', 1280], ['three', 390]])('gives the focus to its decisions in the order of the page (%s at %s)', async (which, width) => {
		const page = await task({ foot: which }, { width });
		try {
			await page.raw.focus('#note');
			const names = [];
			for (let i = 0; i < 3; i++) {
				await page.raw.keyboard.press('Tab');
				names.push(await page.raw.evaluate(() => document.activeElement!.textContent!.trim()));
			}
			expect(names).toEqual(['Eliminar', 'Duplicar', 'Guardar']);
		} finally {
			await page.close();
		}
	});

	it.each([[390, 600], [320, 480]])('stays in sight stacked while the content scrolls, in a window of %s × %s', async (width, height) => {
		const page = await task({ foot: 'three', lines: '40' }, { width, height });
		try {
			const at = () => page.rect('.t-dialog-foot');
			const before = await at();
			stacked(await foot(page));
			expect(before.bottom).toBeLessThanOrEqual(height - 48);
			const body = await page.rect('.t-dialog-body');
			expect([body.bottom - body.top > 100, body.bottom <= before.top]).toEqual([true, true]);
			await page.raw.evaluate(() => (document.querySelector('.t-dialog-body')!.scrollTop = 400));
			expect(await at()).toEqual(before);
		} finally {
			await page.close();
		}
	});
});

describe('the focus of a Dialog that holds a task', () => {
	it.each([
		['its first field', {}, 'name'],
		['the field the product asks for', { initial: 'yes' }, 'note'],
		['its title when it has no fields', { fields: 'none' }, 'Editar sección']
	])('starts on %s', async (_, props, where) => {
		const page = await task(props as Record<string, string>);
		try {
			await expect.poll(() => focused(page)).toBe(where);
		} finally {
			await page.close();
		}
	});

	it('starts on the field with an error of a task that opens with it, in sight', async () => {
		const page = await task({ ends: 'onsubmit', wrong: 'marked', lines: '40' }, { height: 600 });
		try {
			await expect.poll(() => focused(page)).toBe('marked');
			const [field, body] = [await page.rect('#marked'), await page.rect('.t-dialog-body')];
			expect(field.top >= body.top && field.bottom <= body.bottom).toBe(true);
		} finally {
			await page.close();
		}
	});

	it('starts on the dialog itself with a head of the product and no fields', async () => {
		const page = await task({ fields: 'none', head: 'own' });
		try {
			await expect.poll(() => page.raw.evaluate(() => document.activeElement!.getAttribute('role'))).toBe('dialog');
		} finally {
			await page.close();
		}
	});

	it('starts on a day where that is the first field, on what a person reaches', async () => {
		const page = await task({ fields: 'none', pickers: 'yes' });
		try {
			await expect.poll(() => page.raw.evaluate(() => [document.activeElement!.id, document.activeElement!.tagName])).toEqual(['day', 'BUTTON']);
		} finally {
			await page.close();
		}
	});

	it.each(['yes', 'none'])('does not leave it with Tab or Shift+Tab (fields: %s)', async (fields) => {
		const page = await task({ fields });
		try {
			for (const keys of ['Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Shift+Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab', 'Tab']) {
				await page.raw.keyboard.press(keys);
				expect(await page.raw.evaluate(() => !!document.activeElement!.closest('.t-dialog--zones'))).toBe(true);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['Escape', 'the veil', 'its close', 'a button of the product that closes'])('goes back to what opened it when it closes with %s, told once', async (by) => {
		const page = await task({ foot: 'leave' });
		try {
			await page.raw.fill('#note', 'Algo escrito');
			if (by === 'Escape') await page.raw.keyboard.press('Escape');
			else if (by === 'the veil') await page.raw.mouse.click(20, 700);
			else await page.raw.locator(DIALOG).getByRole('button', { name: by === 'its close' ? 'Cerrar' : 'Salir sin guardar' }).click();
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#closed')).toBe('1');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open');
		} finally {
			await page.close();
		}
	});
});

describe('leaving a Dialog with zones', () => {
	const leave = (page: Page, by: string) => (by === 'escape' ? page.raw.keyboard.press('Escape') : page.raw.mouse.click(20, 700));

	it.each(['escape', 'veil'])('tells the product %s before it closes, and stays open with what was written when the product stops it', async (by) => {
		const page = await task({ stays: 'yes' });
		try {
			await page.raw.fill('#note', 'Algo escrito');
			await leave(page, by);
			await expect.poll(() => page.raw.textContent('#asked')).toBe(by);
			await page.raw.waitForTimeout(300);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
			expect(await page.raw.inputValue('#note')).toBe('Algo escrito');
		} finally {
			await page.close();
		}
	});

	it.each(['escape', 'veil'])('tells the product %s once and closes when the product does not stop it', async (by) => {
		const page = await task();
		try {
			await leave(page, by);
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#asked')).toBe(by);
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open');
		} finally {
			await page.close();
		}
	});

	it('is not told when the product closes it', async () => {
		const page = await task({ foot: 'leave' });
		try {
			await page.raw.getByRole('button', { name: 'Salir sin guardar' }).click();
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#asked')).toBe('');
		} finally {
			await page.close();
		}
	});
});

describe('a panel opened in a Dialog that holds a task', () => {
	it.each([
		['calendar', '#day', '.t-cal', 1280, 600],
		['calendar', '#day', '.t-cal', 834, 1112],
		['times', '#time', '.t-times', 1280, 600]
	])('the %s of %s is over it, whole, and changes nothing of it (%s at %s × %s)', async (_, field, panel, width, height) => {
		const page = await task({ pickers: 'yes' }, { width, height });
		try {
			await page.raw.locator(field).scrollIntoViewIfNeeded();
			const before = await page.rect(DIALOG);
			await page.raw.click(field);
			await page.raw.waitForFunction((panel) => {
				const wrap = document.querySelector(panel)?.parentElement;
				return !!wrap && !wrap.classList.contains('is-closed') && wrap.getAnimations().length === 0;
			}, panel);
			const box = await page.rect(panel);
			expect(box.top >= 0 && box.bottom <= height && box.left >= 0 && box.right <= width).toBe(true);
			const seen = await page.raw.locator(panel).evaluate((node) => {
				const box = node.getBoundingClientRect();
				return [[box.left + 24, box.top + 4], [box.right - 24, box.bottom - 4]].map(([x, y]) => node.contains(document.elementFromPoint(x, y)));
			});
			expect(seen).toEqual([true, true]);
			expect(await page.rect(DIALOG)).toEqual(before);
			await page.raw.keyboard.press('Escape');
			await page.raw.waitForFunction((panel) => document.querySelector(panel)?.parentElement?.classList.contains('is-closed') ?? true, panel);
			expect(await page.raw.locator(DIALOG).count()).toBe(1);
		} finally {
			await page.close();
		}
	});
});
