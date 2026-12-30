import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture } from '../../../tests/browser/harness';

afterAll(closeHarness);

type Page = Awaited<ReturnType<typeof openFixture>>;

async function ask(page: Page) {
	await page.raw.focus('#ask');
	await page.raw.keyboard.press('Enter');
	await page.raw.locator('.t-dialog').waitFor();
	await page.raw.waitForFunction(() => document.querySelector('.t-dialog')!.getAnimations().length === 0);
}

/** The dialog as `[left, middle, width, height]` in the window, and what it holds as `[left, top, width, height]` in the dialog. */
const boxes = (page: Page) =>
	page.raw.evaluate(() => {
		const dialog = document.querySelector<HTMLElement>('.t-dialog')!;
		const from = dialog.getBoundingClientRect();
		const place = (node: Element) => {
			const box = node.getBoundingClientRect();
			return [box.left - from.left, box.top - from.top, box.width, box.height].map(Math.round);
		};
		const { paddingTop, paddingLeft, paddingBottom, textAlign, rowGap, maxHeight, overflowY, borderRadius } = getComputedStyle(dialog);
		return {
			dialog: [from.left, from.top + from.height / 2, from.width, from.height].map(Math.round),
			title: place(dialog.querySelector('h4')!),
			message: place(dialog.querySelector('p')!),
			answers: [...dialog.querySelectorAll('.t-decide > button')].map(place),
			style: { paddingTop, paddingLeft, paddingBottom, textAlign, rowGap, maxHeight, overflowY, borderRadius },
			children: [...dialog.children].map((one) => one.className)
		};
	});

describe('a Dialog that asks, with its question in the three zones', () => {
	for (const theme of ['light', 'dark'] as const) {
		for (const [width, left, outer, answer] of [[320, 24, 272, 108], [390, 24, 342, 143], [1280, 424, 432, 188]]) {
			const tall = width < 1024 ? 48 : 40;
			it(`keeps its boxes at ${width} in ${theme}`, async () => {
				const page = await openFixture('DialogAskFixture', { width, height: 800, theme });
				try {
					await ask(page);
					expect(await boxes(page)).toEqual({
						dialog: [left, 400, outer, 130 + tall],
						title: [24, 24, outer - 48, 28],
						message: [24, 68, outer - 48, 22],
						answers: [[24, 106, answer, tall], [32 + answer, 106, answer, tall]],
						style: { paddingTop: '24px', paddingLeft: '24px', paddingBottom: '24px', textAlign: 'start', rowGap: '16px', maxHeight: '752px', overflowY: 'visible', borderRadius: '28px' },
						children: ['t-dialog-head', 't-dialog-body', 't-dialog-foot']
					});
				} finally {
					await page.close();
				}
			});
		}
	}

	it.each([
		['destructive', { destructive: 'yes' }, 390, { dialog: [24, 400, 342, 178], title: [24, 24, 294, 28], message: [24, 68, 294, 22], answers: [[24, 106, 143, 48], [175, 106, 143, 48]], looks: [['Cancelar', 'secondary', 'rgba(0, 0, 0, 0)', 'rgb(20, 18, 16)'], ['Eliminar', 'destructive', 'rgb(185, 28, 28)', 'rgb(249, 244, 238)']] }],
		['destructive', { destructive: 'yes' }, 1280, { dialog: [424, 400, 432, 170], title: [24, 24, 384, 28], message: [24, 68, 384, 22], answers: [[24, 106, 188, 40], [220, 106, 188, 40]], looks: [['Cancelar', 'secondary', 'rgba(0, 0, 0, 0)', 'rgb(20, 18, 16)'], ['Eliminar', 'destructive', 'rgb(185, 28, 28)', 'rgb(249, 244, 238)']] }],
		['with one answer', { alone: 'yes' }, 390, { dialog: [24, 400, 342, 178], title: [24, 24, 294, 28], message: [24, 68, 294, 22], answers: [[24, 106, 294, 48]], looks: [['Eliminar', 'primary', 'rgb(36, 62, 146)', 'rgb(249, 244, 238)']] }],
		['with one answer', { alone: 'yes' }, 1280, { dialog: [424, 400, 432, 170], title: [24, 24, 384, 28], message: [24, 68, 384, 22], answers: [[24, 106, 384, 40]], looks: [['Eliminar', 'primary', 'rgb(36, 62, 146)', 'rgb(249, 244, 238)']] }],
		['with one answer, destructive', { destructive: 'yes', alone: 'yes' }, 1280, { dialog: [424, 400, 432, 170], title: [24, 24, 384, 28], message: [24, 68, 384, 22], answers: [[24, 106, 384, 40]], looks: [['Eliminar', 'destructive', 'rgb(185, 28, 28)', 'rgb(249, 244, 238)']] }],
		['with a message of more lines', { long: 'yes' }, 390, { dialog: [24, 400, 342, 222], title: [24, 24, 294, 28], message: [24, 68, 294, 66], answers: [[24, 150, 143, 48], [175, 150, 143, 48]], looks: [['Cancelar', 'secondary', 'rgba(0, 0, 0, 0)', 'rgb(20, 18, 16)'], ['Eliminar', 'primary', 'rgb(36, 62, 146)', 'rgb(249, 244, 238)']] }],
		['with a message of more lines', { long: 'yes' }, 1280, { dialog: [424, 400, 432, 192], title: [24, 24, 384, 28], message: [24, 68, 384, 44], answers: [[24, 128, 188, 40], [220, 128, 188, 40]], looks: [['Cancelar', 'secondary', 'rgba(0, 0, 0, 0)', 'rgb(20, 18, 16)'], ['Eliminar', 'primary', 'rgb(36, 62, 146)', 'rgb(249, 244, 238)']] }]
	])('keeps its boxes and its colors %s (%j) at %s', async (_, props, width, expected) => {
		const page = await openFixture('DialogAskFixture', { width, height: 800, props: props as Record<string, string> });
		try {
			await ask(page);
			const { dialog, title, message, answers } = await boxes(page);
			const looks = await page.raw.locator('.t-decide > button').evaluateAll((all) => all.map((one) => [one.textContent, one.className.split('--')[1], getComputedStyle(one).backgroundColor, getComputedStyle(one).color]));
			expect({ dialog, title, message, answers, looks }).toEqual(expected);
		} finally {
			await page.close();
		}
	});

	it('is an alert named by its title and told by its message, with no form', async () => {
		const page = await openFixture('DialogAskFixture', { width: 1280, height: 800 });
		try {
			await ask(page);
			const alert = page.raw.getByRole('alertdialog', { name: '¿Eliminar?', exact: true });
			expect(await alert.count()).toBe(1);
			expect(await page.raw.getByRole('dialog').count()).toBe(0);
			expect(await alert.evaluate((node) => document.getElementById(node.getAttribute('aria-describedby')!)!.textContent)).toBe('Se elimina para siempre.');
			expect(await alert.locator('form').count()).toBe(0);
		} finally {
			await page.close();
		}
	});

	it.each([
		['the one that confirms', {}, 'Eliminar'],
		['the other one when it is destructive', { destructive: 'yes' }, 'Cancelar'],
		['its title when it is destructive and alone', { destructive: 'yes', alone: 'yes' }, '¿Eliminar?']
	])('starts the focus on %s', async (_, props, text) => {
		const page = await openFixture('DialogAskFixture', { width: 1280, height: 800, props: props as Record<string, string> });
		try {
			await ask(page);
			expect(await page.raw.evaluate(() => document.activeElement!.textContent)).toBe(text);
		} finally {
			await page.close();
		}
	});

	it.each(['Escape', 'the veil', 'its button'])('is cancelled once with %s, and the focus goes back to what opened it', async (by) => {
		const page = await openFixture('DialogAskFixture', { width: 1280, height: 800 });
		try {
			await ask(page);
			if (by === 'Escape') await page.raw.keyboard.press('Escape');
			else if (by === 'the veil') await page.raw.mouse.click(20, 700);
			else await page.raw.getByRole('button', { name: 'Cancelar' }).click();
			await page.raw.locator('.t-dialog').waitFor({ state: 'detached' });
			expect(await page.raw.textContent('#cancelled')).toBe('1');
			expect(await page.raw.textContent('#confirmed')).toBe('0');
			await page.raw.waitForFunction(() => document.activeElement?.id === 'ask');
		} finally {
			await page.close();
		}
	});
});
