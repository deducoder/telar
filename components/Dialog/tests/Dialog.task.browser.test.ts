import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;
const DIALOG = '.t-dialog--task';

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
			const [head, text, field, foot] = await Promise.all([page.rect(`${DIALOG} h4`), page.rect('#text'), page.rect('#name'), page.rect(`${DIALOG} button[type="submit"]`)]);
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
			expect(buttons).toEqual([['Eliminar', 't-btn--text t-btn--danger', true], ['Cancelar', 't-btn--secondary', true], ['Guardar', 't-btn--primary', true]]);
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
			const still = async () => [await page.rect(`${DIALOG} h4`), await page.rect(`${DIALOG} [aria-label="Cerrar"]`), await page.rect(`${DIALOG} button[type="submit"]`)];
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
				expect(await page.raw.evaluate(() => !!document.activeElement!.closest('.t-dialog--task'))).toBe(true);
			}
		} finally {
			await page.close();
		}
	});

	it.each(['Escape', 'the veil', 'its close', 'a button of its foot'])('goes back to what opened it when it closes with %s, told once', async (by) => {
		const page = await task();
		try {
			await page.raw.fill('#note', 'Algo escrito');
			if (by === 'Escape') await page.raw.keyboard.press('Escape');
			else if (by === 'the veil') await page.raw.mouse.click(20, 700);
			else await page.raw.locator(DIALOG).getByRole('button', { name: by === 'its close' ? 'Cerrar' : 'Cancelar' }).click();
			await page.raw.locator(DIALOG).waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#closed')).toBe('1');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'open');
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
