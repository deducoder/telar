import { afterAll, describe, expect, it } from 'vitest';
import { focused, heard, list, says, using } from '../../../tests/browser/file-upload';
import { choose, picture } from '../../../tests/browser/files';
import { atRest, closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const ROUND = { photo: true, shape: 'round', crop: true, label: 'Foto de perfil', hint: 'JPG o PNG, hasta 5 MB.' };
const had = [{ name: 'Ana.jpg', image: '/ana.jpg' }];

/** The layer is there, with its image drawn. */
async function framing(page: FixturePage, layer: '.t-sheet' | '.t-dialog') {
	await page.raw.waitForFunction((layer) => (document.querySelector(`${layer} .t-crop-img`) as HTMLImageElement)?.naturalWidth > 0, layer);
	await page.raw.waitForFunction(atRest);
}
const closed = (page: FixturePage) => page.raw.waitForFunction(() => !document.querySelector('.t-sheet, .t-dialog'));

describe('a round photo that is framed in a FileUpload', () => {
	it.each([
		[390, '.t-sheet'],
		[600, '.t-dialog'],
		[1280, '.t-dialog']
	] as const)('is framed at %i in %s before the product receives it, square', (width, layer) =>
		using({ given: ROUND, width }, async (page) => {
			await choose(page, '.t-upload', [picture('Perfil.svg')]);
			await framing(page, layer);
			expect(await page.raw.locator(layer === '.t-sheet' ? '.t-dialog' : '.t-sheet').count()).toBe(0);
			expect(await page.raw.locator(`${layer} h4`).innerText()).toBe('Encuadra la foto');
			expect(await list(page)).toEqual([]);
			await page.raw.getByRole('button', { name: 'Usar foto' }).click();
			await closed(page);
			expect(await heard(page)).toBe('select: Perfil.jpg');
			await page.raw.waitForFunction(() => (document.querySelector('.t-upload img') as HTMLImageElement)?.naturalWidth > 0);
			expect(await page.raw.locator('.t-upload img').evaluate((one: HTMLImageElement) => one.naturalWidth === one.naturalHeight)).toBe(true);
			await expect.poll(() => focused(page)).toBe('Cambiar foto');
		}));

	it('is already in its form when the product hears it', () =>
		using({ given: { ...ROUND, name: 'foto' }, width: 390 }, async (page) => {
			await choose(page, '.t-upload', [picture('Perfil.svg')]);
			await framing(page, '.t-sheet');
			await page.raw.getByRole('button', { name: 'Usar foto' }).click();
			await closed(page);
			expect(await page.attribute('.telar', 'data-sends')).toBe('Perfil.jpg');
		}));

	it('stays as it was when the layer is closed', () =>
		using({ given: ROUND, start: had, width: 390 }, async (page) => {
			await page.raw.getByRole('button', { name: 'Cambiar foto' }).click();
			await choose(page, '[role=menuitem]:has-text("Elegir otra")', [picture('Perfil.svg')]);
			await framing(page, '.t-sheet');
			await page.raw.getByRole('button', { name: 'Cerrar' }).click();
			await closed(page);
			expect((await list(page))[0].name).toBe('Ana.jpg');
			expect(await heard(page)).toBe('');
		}));

	it('says that one the browser does not draw cannot be used', () =>
		using({ given: ROUND, width: 390 }, async (page) => {
			await choose(page, '.t-upload', [{ name: 'Rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no') }]);
			await expect.poll(() => says(page)).toBe('«Rota.jpg» no se puede usar. JPG o PNG, hasta 5 MB.');
			await closed(page);
			expect(await list(page)).toEqual([]);
		}));

	it.each([{ shape: 'square' }, { crop: false }])('is given as it was chosen with %j', (given) =>
		using({ given: { ...ROUND, ...given }, width: 390 }, async (page) => {
			await choose(page, '.t-upload', [picture('Perfil.svg')]);
			expect(await heard(page)).toBe('select: Perfil.svg');
			expect(await page.raw.locator('.t-sheet').count()).toBe(0);
		}));
});
