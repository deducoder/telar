import { afterAll, describe, expect, it } from 'vitest';
import { focused, heard, item, list, says, using } from '../../../tests/browser/file-upload';
import { choose, file, picture } from '../../../tests/browser/files';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const ONE = { compact: true, label: 'Recibo' };
const bill = [{ name: 'Luz.pdf', size: 1000 }];
const box = async (page: FixturePage) => {
	const { left, top, width, height } = await page.rect('.t-file--compact');
	return [left, top, width, height];
};

describe('a FileUpload that is one button', () => {
	it.each([{}, { photo: true }])('is 44 in its four states, and nothing around it moves: %j', ({ photo }: { photo?: boolean }) =>
		using({ given: { ...ONE, photo }, props: { retries: '1' } }, async (page) => {
			const before = await box(page);
			expect(before.slice(2)).toEqual([44, 44]);
			const after = (await page.rect('#after')).top;
			const button = '.t-file--compact :is(.t-file-one, .t-file-off)';
			const same = async () => {
				expect(await box(page)).toEqual(before);
				expect(await page.rect(button)).toMatchObject({ left: before[0], top: before[1], width: 44, height: 44 });
				expect((await page.rect('#after')).top).toBe(after);
			};
			await same();
			await choose(page, '.t-file-one', [photo ? picture('Luz.pdf') : file('Luz.pdf', 'application/pdf')]);
			if (photo) await page.raw.waitForFunction(() => (document.querySelector('.t-file-one img') as HTMLImageElement)?.naturalWidth > 0);
			await same();
			// It goes up: a ring with the X that cancels it
			await item(page, 0, { progress: 40 });
			await same();
			expect(await page.raw.getByRole('progressbar', { name: 'Subiendo Luz.pdf' }).getAttribute('aria-valuenow')).toBe('40');
			expect(await page.raw.getByRole('button', { name: 'Cancelar la subida de Luz.pdf' }).locator('.t-file-ring').count()).toBe(1);
			// It fails: it is tried again
			await item(page, 0, { progress: undefined, error: 'No se subió.' });
			await same();
			await page.raw.getByRole('button', { name: 'Recibo: No se subió. Reintentar' }).click();
			expect(await heard(page)).toBe('select: Luz.pdf | retry: Luz.pdf');
			expect(await says(page)).toBe('No se subió.');
			// It is there: a menu
			await item(page, 0, { error: undefined });
			await same();
			await page.raw.getByRole('button', { name: 'Recibo: Luz.pdf' }).click();
			expect(await page.raw.getByRole('menuitem').allInnerTexts()).toEqual([photo ? 'Elegir otra' : 'Elegir otro', 'Quitar']);
			await page.raw.getByRole('menuitem', { name: 'Quitar' }).click();
			expect(await list(page)).toEqual([]);
			await expect.poll(() => focused(page)).toBe('file');
		}));

	it('is heard with its name when it is empty', () =>
		using({ given: ONE }, async (page) => {
			expect(await page.raw.locator('input[type=file]').evaluate((one) => one.getAttribute('aria-labelledby')!.split(' ').map((id) => document.getElementById(id)!.textContent))).toEqual(['Recibo', 'Agregar']);
			expect((await page.rect('.t-file > .t-vh')).width).toBeLessThanOrEqual(1);
		}));

	it.each([
		[{}, '999px'],
		[{ photo: true }, '8px'],
		[{ photo: true, shape: 'round' }, '999px']
	])('is round, and square only with a photo that is: %j', (given, radius) =>
		using({ given: { ...ONE, ...given } }, async (page) => {
			expect((await page.style('.t-file-one', ['borderTopLeftRadius'])).borderTopLeftRadius).toBe(radius);
			await choose(page, '.t-file-one', [picture('Fachada.svg')]);
			await page.raw.waitForFunction(() => (document.querySelector('.t-file-one img') as HTMLImageElement)?.naturalWidth > 0);
			expect((await page.style('.t-file-one', ['borderTopLeftRadius'])).borderTopLeftRadius).toBe(radius);
		}));

	it('gives the product what did not go in, already in words, and a screen reader hears it', () =>
		using({ given: ONE }, async (page) => {
			await choose(page, '.t-file-one', [file('a.mov', 'video/quicktime')]);
			const message = '«a.mov» no se puede usar. PDF o foto, hasta 5 MB cada uno.';
			expect(await heard(page)).toBe(`reject: ${message}`);
			expect((await page.raw.locator('.t-file > [role=status]').textContent())?.trim()).toBe(message);
		}));

	it('is changed for another one', () =>
		using({ given: ONE, start: bill }, async (page) => {
			await page.raw.getByRole('button', { name: 'Recibo: Luz.pdf' }).click();
			await choose(page, '[role=menuitem]:has-text("Elegir otro")', [file('Agua.pdf', 'application/pdf')]);
			expect((await list(page)).map(({ name }: { name: string }) => name)).toEqual(['Agua.pdf']);
		}));
});
