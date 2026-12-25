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
const focused = (page: Page) => page.raw.evaluate(() => document.activeElement!.id || document.activeElement!.getAttribute('aria-label'));

describe('a Dialog with zones', () => {
	it('shows in each zone only what the product put, where the product put it', async () => {
		const page = await task({ foot: 'three' });
		try {
			const zones = await page.raw.locator(`${DIALOG} > *`).evaluateAll((all) => all.map((zone) => [zone.className, [...zone.children].map((one) => one.id || one.tagName)]));
			expect(zones).toEqual([['t-dialog-head', ['head']], ['t-dialog-body', ['text', 'edit']], ['t-dialog-foot', ['foot']]]);
			// The product put its buttons at the left and nothing between its blocks
			const [dialog, first, text, form] = await Promise.all([page.rect(DIALOG), page.rect('#foot button'), page.rect('#text'), page.rect('#edit')]);
			expect([Math.round(first.left - dialog.left), Math.round(form.top - text.bottom)]).toEqual([24, 0]);
		} finally {
			await page.close();
		}
	});

	it('shows its head, its content and its foot, one under the other', async () => {
		const page = await task();
		try {
			const [head, text, field, foot] = await Promise.all([page.rect(`${DIALOG} h2`), page.rect('#text'), page.rect('#name'), page.rect('#foot button[type="submit"]')]);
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
			const buttons = await page.raw.locator('#foot button').evaluateAll((all) =>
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

	it('leaves no room for a head it does not have', async () => {
		const page = await task({ head: 'none' });
		try {
			expect(await page.raw.locator('.t-dialog-head').count()).toBe(0);
			const [dialog, first] = [await page.rect(DIALOG), await page.rect('#text')];
			expect(Math.round(first.top - dialog.top)).toBe(24);
		} finally {
			await page.close();
		}
	});

	it.each([[1280, 600], [834, 1112], [390, 600], [320, 480]])('scrolls a content taller than a window of %s × %s, with its head and its foot in sight', async (width, height) => {
		const page = await task({ lines: '80' }, { width, height });
		try {
			const still = async () => [await page.rect(`${DIALOG} h2`), await page.rect(`${DIALOG} [aria-label="Cerrar"]`), await page.rect('#foot button[type="submit"]')];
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

	it.each(['dialog', 'alertdialog'] as const)('is told by a screen reader as %s, with the name the product gives it', async (role) => {
		const page = await task({ role });
		try {
			const told = page.raw.getByRole(role, { name: 'Editar la sección uno', exact: true });
			expect(await told.count()).toBe(1);
			expect(await page.raw.getByRole(role === 'dialog' ? 'alertdialog' : 'dialog').count()).toBe(0);
			// An alert is told with what it says; the content of a dialog is read by the person
			const says = await told.evaluate((node) => document.getElementById(node.getAttribute('aria-describedby') ?? '')?.textContent ?? '');
			expect(says.includes('Lo que cambies se ve de inmediato.')).toBe(role === 'alertdialog');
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

describe('the foot of a Dialog with zones', () => {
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
});

describe('the focus of a Dialog with zones', () => {
	it.each([
		['its first control', {}, 'Cerrar'],
		['what the product asks for', { initial: 'yes' }, 'note']
	])('starts on %s', async (_, props, where) => {
		const page = await task(props as Record<string, string>);
		try {
			await expect.poll(() => focused(page)).toBe(where);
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

	it.each(['Escape', 'the veil', 'its close', 'a button of the foot'])('goes back to what opened it when it closes with %s', async (by) => {
		const page = await task({ foot: 'leave' });
		try {
			await page.raw.fill('#note', 'Algo escrito');
			if (by === 'Escape') await page.raw.keyboard.press('Escape');
			else if (by === 'the veil') await page.raw.mouse.click(20, 700);
			else await page.raw.locator(DIALOG).getByRole('button', { name: by === 'its close' ? 'Cerrar' : 'Salir sin guardar' }).click();
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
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

describe('a panel opened in a Dialog with zones', () => {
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
