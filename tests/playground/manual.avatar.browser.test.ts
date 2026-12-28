import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const sizes = [['the narrowest phone', 320], ['a phone', 390], ['a computer', 1280]] as const;
const open = (width: number) => openManual('components/avatar', { width, height: 844, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, id: string, name: string, value: string) => box(page, id).getByLabel(name, { exact: true }).selectOption({ label: value });

describe('the page of Avatar in the manual', () => {
	it('writes the address of each photo in its code, one a person can read, and draws every photo', async () => {
		const page = await open(1280);
		try {
			const code = (id: string) => expect.poll(() => box(page, id).locator('pre').first().innerText());
			await code('try-avatar').toContain('<Avatar name="Ana Ruiz" src="/ana.jpg" />');
			await code('try-avatar-group').toContain("{ name: 'Ana Ruiz', src: '/ana.jpg' }");
			const photos = page.raw.locator('main .t-avatar img');
			await expect.poll(() => photos.evaluateAll((all) => all.every((one) => one.classList.contains('is-in') && (one as HTMLImageElement).naturalWidth > 0))).toBe(true);
			expect(await photos.count()).toBeGreaterThan(5);
			expect(await photos.evaluateAll((all) => [...new Set(all.map((one) => one.getAttribute('src')))].sort())).toEqual(['/ana.jpg', '/eva.jpg']);
			expect(await page.raw.locator('main pre').evaluateAll((all) => all.filter((one) => one.textContent!.includes('data:')).length)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it('is tried with its controls, and its code says what is chosen', async () => {
		const page = await open(1280);
		try {
			const demo = box(page, 'try-avatar');
			await demo.locator('img.is-in').waitFor();
			await pick(page, 'try-avatar', 'Qué hay', 'Iniciales');
			await pick(page, 'try-avatar', 'Tamaño', 'Grande, 120');
			await pick(page, 'try-avatar', 'Forma', 'Cuadrada');
			await demo.getByRole('switch', { name: 'El nombre ya está al lado' }).click();
			expect(await demo.locator('.t-avatar').getAttribute('class')).toBe('t-avatar t-avatar--large t-avatar--square');
			await expect.poll(() => demo.locator('pre').first().innerText()).toContain('<Avatar name="Luis Mora" size="large" shape="square" decorative />');
			const group = box(page, 'try-avatar-group');
			expect(await group.locator('.t-avatar').allInnerTexts()).toEqual(['AR', 'LM', 'EP', '+2']);
			await pick(page, 'try-avatar-group', 'A la vista', '5');
			expect(await group.locator('.t-avatar').count()).toBe(5);
		} finally {
			await page.close();
		}
	}, 60000);

	it('writes the name next to the avatar when it is already there, in the box and in the code, and says what a screen reader hears', async () => {
		const page = await open(1280);
		try {
			const demo = box(page, 'try-avatar');
			const stage = demo.locator('[data-stage]');
			const toggle = demo.getByRole('switch', { name: 'El nombre ya está al lado' });
			const code = () => demo.locator('pre').first().innerText();
			const hears = (text: string) => demo.locator('[role="group"]').getByText(`Un lector de pantalla oye${text}`).waitFor();
			await hears(': Ana Ruiz, imagen');
			expect(await stage.getByRole('img', { name: 'Ana Ruiz' }).count()).toBe(1);
			expect(await stage.getByText('Ana Ruiz').count()).toBe(0);

			await toggle.click();
			await hears(' una sola vez: Ana Ruiz');
			expect(await stage.getByRole('img').count()).toBe(0);
			const name = stage.getByText('Ana Ruiz', { exact: true });
			expect(await name.evaluate((one) => [getComputedStyle(one).fontSize, getComputedStyle(one).lineHeight])).toEqual(['16px', '24px']);
			await expect.poll(code).toMatch(/<Avatar name="Ana Ruiz" src="\/ana\.jpg" decorative \/>\s+\d*\s*<span[^>]*>Ana Ruiz<\/span>/);
			expect(await code()).not.toMatch(/lector|\{#if|props/);

			await pick(page, 'try-avatar', 'Qué hay', 'Ícono');
			await hears(' una sola vez: 55 1234 5678');
			await stage.getByText('55 1234 5678', { exact: true }).waitFor();
			await toggle.click();
			await hears(': 55 1234 5678, imagen');
			await expect.poll(code).toContain('<Avatar name="55 1234 5678" />');
			expect(await code()).not.toContain('<span');
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps its box and its controls as tall with the name next to it, whole and in the middle, on %s', async (_, width) => {
		const page = await open(width);
		try {
			const demo = box(page, 'try-avatar');
			const height = () => demo.locator('.top').evaluate((one) => one.getBoundingClientRect().height);
			await demo.locator('.t-avatar').first().waitFor();
			const before = await height();
			for (const size of ['Chico, 32', 'Normal, 48', 'Grande, 120'])
				for (const what of ['Foto', 'Iniciales', 'Una palabra', 'Ícono']) {
					await pick(page, 'try-avatar', 'Tamaño', size);
					await pick(page, 'try-avatar', 'Qué hay', what);
					expect(await height(), `${size}, ${what}, off`).toBe(before);
					await demo.getByRole('switch').click();
					const seen = await demo.locator('[data-stage]').evaluate((stage) => {
						const box = stage.getBoundingClientRect();
						const avatar = stage.querySelector('.t-avatar')!.getBoundingClientRect();
						const name = stage.querySelector('.t-avatar + span')!.getBoundingClientRect();
						return { middle: Math.abs((avatar.left + name.right) / 2 - (box.left + box.right) / 2) <= 2, level: Math.abs(avatar.top + avatar.height / 2 - name.top - name.height / 2) <= 2, apart: Math.round(name.left - avatar.right), inside: avatar.left >= box.left && name.right <= box.right };
					});
					expect(seen, `${size}, ${what}`).toEqual({ middle: true, level: true, apart: 12, inside: true });
					expect(await height(), `${size}, ${what}, on`).toBe(before);
					await demo.getByRole('switch').click();
				}
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('keeps the box of each one as tall and the piece in its middle, whatever is chosen, on %s', async (_, width) => {
		const page = await open(width);
		try {
			for (const [id, piece, name, values] of [
				['try-avatar', '.t-avatar', 'Tamaño', ['Normal, 48', 'Chico, 32', 'Grande, 120']],
				['try-avatar-group', '.t-avatars', 'A la vista', ['3', '2', '5']]
			] as const) {
				const seen = () =>
					box(page, id).evaluate((one, piece) => {
						const stage = one.querySelector('[data-stage]')!.getBoundingClientRect();
						const drawn = one.querySelector(piece)!.getBoundingClientRect();
						return { height: stage.height, middle: Math.max(Math.abs(drawn.left + drawn.width / 2 - stage.left - stage.width / 2), Math.abs(drawn.top + drawn.height / 2 - stage.top - stage.height / 2)) <= 1, inside: drawn.left >= stage.left && drawn.right <= stage.right };
					}, piece);
				await box(page, id).locator(piece).first().waitFor();
				const first = await seen();
				expect(first).toMatchObject({ middle: true, inside: true });
				for (const value of values) {
					await pick(page, id, name, value);
					expect(await seen(), value).toEqual(first);
				}
			}
			expect(await page.raw.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
		} finally {
			await page.close();
		}
	}, 60000);

	it.each(sizes)('puts the three sizes of each state side by side, apart and inside the table, on %s', async (_, width) => {
		const page = await open(width);
		try {
			await page.raw.locator('[data-state-table] .t-avatar').first().waitFor();
			const found = await page.raw.locator('[data-state-table]').evaluate((table) => {
				const edge = table.querySelector('[data-stage]')!.getBoundingClientRect().right;
				return [...table.querySelectorAll('tbody tr')].map((row) => {
					const all = [...row.querySelectorAll('.t-avatar')].map((one) => one.getBoundingClientRect());
					return { wide: all.map((one) => one.width), apart: all.every((one, at) => !at || one.left >= all[at - 1].right + 8), inside: all.at(-1)!.right <= edge };
				});
			});
			expect(found).toEqual(Array(4).fill({ wide: [32, 48, 120], apart: true, inside: true }));
		} finally {
			await page.close();
		}
	}, 60000);
});
