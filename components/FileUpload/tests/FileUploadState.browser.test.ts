import { afterAll, describe, expect, it } from 'vitest';
import { focused, heard, item, using } from '../../../tests/browser/file-upload';
import { closeHarness } from '../../../tests/browser/harness';

afterAll(closeHarness);

const MANY = { multiple: true };
const three = ['A.pdf', 'B.pdf', 'C.pdf'].map((name) => ({ name, size: 1000 }));

describe('a file that goes up in a FileUpload', () => {
	it('has a bar in its row, that says how far it is, and its X cancels it', () =>
		using({ given: MANY, start: [three[0], { ...three[1], progress: 64 }] }, async (page) => {
			const bar = page.raw.getByRole('progressbar', { name: 'Subiendo B.pdf' });
			expect(await bar.getAttribute('aria-valuenow')).toBe('64');
			expect(await page.raw.locator('li').nth(1).locator('small').innerText()).toBe('64 %');
			expect(await page.raw.getByRole('progressbar').count()).toBe(1);
			expect(await bar.locator('i').evaluate((one) => getComputedStyle(one).clipPath)).toMatch(/^inset\(0px 36% 0px 0px/);
			await page.raw.getByRole('button', { name: 'Cancelar la subida de B.pdf' }).click();
			expect(await page.raw.locator('li').count()).toBe(1);
			expect(await heard(page)).toBe('remove: B.pdf');
		}));

	it('goes from 0 to 100, whatever the product says', () =>
		using({ given: MANY, start: [{ ...three[0], progress: -3 }, { ...three[1], progress: 140.4 }, { ...three[2], progress: 33.333 }] }, async (page) => {
			expect(await page.raw.locator('small').allInnerTexts()).toEqual(['0 %', '100 %', '33 %']);
		}));

	it('keeps the focus on its X as it advances and ends', () =>
		using({ given: MANY, start: [{ ...three[0], progress: 0 }, three[1]] }, async (page) => {
			await page.raw.getByRole('button', { name: 'Cancelar la subida de A.pdf' }).focus();
			await item(page, 0, { progress: 50 });
			expect(await focused(page)).toBe('Cancelar la subida de A.pdf');
			await item(page, 0, { progress: undefined });
			await expect.poll(() => focused(page)).toBe('Quitar A.pdf');
		}));
});

describe('a file that fails in a FileUpload', () => {
	it('says what happened with a symbol and is tried again or removed, and the others go on', () =>
		using({ given: MANY, props: { retries: '1' }, start: [{ ...three[0], progress: 20 }, { ...three[1], progress: 50 }, three[2]] }, async (page) => {
			await item(page, 1, { progress: undefined, error: 'No se subió.' });
			const row = page.raw.locator('li').nth(1);
			await row.locator('.is-error').waitFor();
			expect(await row.locator('small').innerText()).toContain('No se subió.');
			expect(await row.locator('small .t-ico').count()).toBe(1);
			expect(await page.raw.locator('li').first().locator('small').innerText()).toBe('20 %');
			// It is heard without going to it, by its name
			expect(await page.raw.locator('.t-file > .t-vh[role=status]').textContent().then((said) => said?.trim())).toBe('B.pdf: no se subió.');
			await page.raw.getByRole('button', { name: 'Reintentar B.pdf' }).click();
			expect(await heard(page)).toBe('retry: B.pdf');
			// What tried again leaves: its X takes the focus
			await item(page, 1, { progress: 0, error: undefined });
			await expect.poll(() => focused(page)).toBe('Cancelar la subida de B.pdf');
			await item(page, 1, { progress: undefined, error: 'No se subió.' });
			await page.raw.getByRole('button', { name: 'Quitar B.pdf' }).click();
			expect(await heard(page)).toBe('retry: B.pdf | remove: B.pdf');
		}));

	it('keeps its symbol next to what happened, also when that takes several lines', () =>
		using({ given: MANY, props: { wide: '200' }, start: [{ ...three[0], error: 'La conexión se cortó antes de terminar.' }] }, async (page) => {
			const { icon, text } = await page.raw.locator('small').evaluate((one) => {
				const [icon, text] = ['.t-ico', 'span > span'].map((part) => one.querySelector(part)!.getBoundingClientRect());
				return { icon: { top: icon.top, right: icon.right }, text: { top: text.top, left: text.left, lines: text.height / 18 } };
			});
			expect(text.lines).toBeGreaterThan(1);
			expect([Math.round(icon.top), icon.right < text.left]).toEqual([Math.round(text.top), true]);
		}));

	it('is touched in 44 to try again, and is only removed when the product does not try again', async () => {
		const start = [{ ...three[0], error: 'No se subió.' }];
		await using({ props: { retries: '1' }, start }, async (page) => {
			expect(await page.raw.locator('.t-file-again').evaluate((one) => one.getBoundingClientRect().height - 2 * parseFloat(getComputedStyle(one, '::before').top))).toBe(44);
		});
		await using({ start }, async (page) => {
			expect(await page.raw.locator('.t-file-again').count()).toBe(0);
			expect(await page.raw.getByRole('button', { name: 'Quitar A.pdf' }).count()).toBe(1);
		});
	});
});

describe('what follows a FileUpload', () => {
	it('does not move as a file goes up, fails, is tried again and ends', () =>
		using({ given: MANY, props: { retries: '1' }, start: three }, async (page) => {
			const tops = async () => [(await page.rect('#after')).top, ...(await page.raw.locator('li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().top)))];
			const before = await tops();
			for (const next of [{ progress: 0 }, { progress: 70 }, { progress: undefined, error: 'No se subió.' }, { progress: 1, error: undefined }, { progress: undefined }]) {
				await item(page, 1, next);
				expect(await tops()).toEqual(before);
			}
		}));
});
