import { afterAll, describe, expect, it } from 'vitest';
import { focused, heard, item, list, says, using } from '../../../tests/browser/file-upload';
import { choose, file, picture } from '../../../tests/browser/files';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const PHOTO = { photo: true, label: 'Foto del producto', accept: 'image/*', hint: 'JPG o PNG, hasta 5 MB.' };
const plate = [{ name: 'Mole.jpg', image: '/ana.jpg' }];
const change = (page: FixturePage) => page.raw.getByRole('button', { name: 'Cambiar foto' });

describe('one photo in a FileUpload', () => {
	it.each([
		[{}, 120, '16px'],
		[{ large: true }, 160, '16px'],
		[{ shape: 'round' }, 120, '999px'],
		[{ shape: 'round', large: true }, 120, '999px']
	])('is a box in the middle with what to do in it, and its photo takes it whole: %j', (given, size, radius) =>
		using({ given: { ...PHOTO, ...given } }, async (page) => {
			const at = async () => {
				const { left, top, width, height } = await page.rect('.t-upload');
				return { left, top, width, height };
			};
			const empty = await at();
			expect([empty.width, empty.height, empty.left]).toEqual([size, size, 16 + (328 - size) / 2]);
			expect((await page.style('.t-upload', ['borderTopLeftRadius'])).borderTopLeftRadius).toBe(radius);
			expect((await page.raw.locator('.t-upload').innerText()).trim()).toBe('Agregar');
			await choose(page, '.t-upload', [picture('Mole.svg')]);
			await page.raw.waitForFunction(() => (document.querySelector('.t-upload img') as HTMLImageElement)?.naturalWidth > 0);
			expect(await at()).toEqual(empty);
			expect((await page.rect('.t-upload img')).width).toBe(size);
			expect(await page.raw.locator('.t-upload-cam').isVisible()).toBe(true);
			expect(await page.raw.locator('.t-file-rows, .t-file-name').count()).toBe(0);
		}));

	it('is dashed as a zone, in the shape of its box', () =>
		using({ given: { ...PHOTO, large: true, dropzone: true } }, async (page) => {
			expect((await page.style('.t-upload', ['borderTopStyle'])).borderTopStyle).toBe('dashed');
			expect((await page.rect('.t-upload')).width).toBe(160);
			expect(await page.raw.locator('.t-file-zone').count()).toBe(0);
		}));

	it('carries the symbol of the product when it is empty', () =>
		using({ given: { ...PHOTO, icon: 'M0-960h960v960H0Z' } }, async (page) => {
			expect(await page.raw.locator('.t-upload path').getAttribute('d')).toBe('M0-960h960v960H0Z');
		}));

	it('is one that already is in the server, without a size', () =>
		using({ given: PHOTO, start: plate }, async (page) => {
			expect(await page.attribute('.t-upload img', 'src')).toBe('/ana.jpg');
			expect(await page.raw.locator('input[type=file]').isVisible()).toBe(false);
		}));

	it('is any image when the product says no types', () =>
		using({ given: { photo: true, label: 'Foto', accept: null } }, async (page) => {
			expect(await page.attribute('input[type=file]', 'accept')).toBe('image/*');
		}));

	it('is changed for another one from its menu, which takes its place', () =>
		using({ given: PHOTO, start: plate }, async (page) => {
			await change(page).click();
			await choose(page, '[role=menuitem]:has-text("Elegir otra")', [picture('Pozole.svg')]);
			expect((await list(page)).map(({ name }: { name: string }) => name)).toEqual(['Pozole.svg']);
			expect(await heard(page)).toBe('select: Pozole.svg');
			await expect.poll(() => focused(page)).toBe('Cambiar foto');
		}));

	it('is taken off from its menu, and the focus goes to what adds', () =>
		using({ given: PHOTO, start: plate }, async (page) => {
			await change(page).focus();
			await page.raw.keyboard.press('Enter');
			await page.raw.getByRole('menuitem', { name: 'Quitar' }).click();
			expect(await list(page)).toEqual([]);
			expect(await heard(page)).toBe('remove: Mole.jpg');
			await expect.poll(() => focused(page)).toBe('file');
		}));

	it('says how far it is with a ring that cancels it, and is not changed meanwhile', () =>
		using({ given: PHOTO, start: [{ ...plate[0], progress: 70 }] }, async (page) => {
			const ring = page.raw.getByRole('button', { name: 'Cancelar la subida de Mole.jpg' });
			const [box, photo] = [(await ring.boundingBox())!, await page.rect('.t-upload')];
			expect([box.width, box.x - photo.left, box.y - photo.top]).toEqual([48, 36, 36]);
			expect(await page.raw.getByRole('progressbar', { name: 'Subiendo Mole.jpg' }).getAttribute('aria-valuenow')).toBe('70');
			expect(await change(page).count()).toBe(0);
			// When it ends, the photo takes the focus of its ring
			await ring.focus();
			await item(page, 0, { progress: undefined });
			await expect.poll(() => focused(page)).toBe('Cambiar foto');
		}));

	it('still offers another one when what was chosen in its place is not accepted', () =>
		using({ given: PHOTO, props: { retries: '1' }, start: [{ ...plate[0], error: 'No se subió.' }] }, async (page) => {
			await choose(page, '.t-help >> text=Elegir otra', [{ name: 'Menú.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') }]);
			expect(await says(page)).toMatch(/^«Menú\.pdf» no se puede usar\. JPG o PNG, hasta 5 MB\. *Elegir otra$/);
			await choose(page, '.t-help >> text=Elegir otra', [picture('Pozole.svg')]);
			expect((await list(page))[0]).toMatchObject({ name: 'Pozole.svg' });
		}));

	it('is tried again when it is touched after it failed, or another one is chosen under it', () =>
		using({ given: PHOTO, props: { retries: '1' }, start: [{ ...plate[0], error: 'No se subió.' }] }, async (page) => {
			expect(await says(page)).toMatch(/^No se subió\. *Elegir otra$/);
			await page.raw.getByRole('button', { name: 'Reintentar Mole.jpg' }).click();
			expect(await heard(page)).toBe('retry: Mole.jpg');
			await choose(page, '.t-help >> text=Elegir otra', [picture('Pozole.svg')]);
			expect((await list(page))[0]).toMatchObject({ name: 'Pozole.svg' });
			expect(await says(page)).toBe('JPG o PNG, hasta 5 MB.');
		}));

	it('is changed or taken off after it failed when the product does not try again', () =>
		using({ given: PHOTO, start: [{ ...plate[0], error: 'No se subió.' }] }, async (page) => {
			await change(page).click();
			expect(await page.raw.getByRole('menuitem').allInnerTexts()).toEqual(['Elegir otra', 'Quitar']);
		}));

	it('stays when another one is not accepted, and it says which one', () =>
		using({ given: PHOTO, start: plate }, async (page) => {
			await change(page).click();
			await choose(page, '[role=menuitem]:has-text("Elegir otra")', [file('a.pdf', 'application/pdf')]);
			expect(await says(page)).toBe('«a.pdf» no se puede usar. JPG o PNG, hasta 5 MB.');
			expect((await list(page))[0].name).toBe('Mole.jpg');
		}));

	it.each([{}, { large: true }, { shape: 'round' }])('moves nothing under it as it comes, goes up, fails and leaves: %j', (given) =>
		using({ given: { ...PHOTO, ...given }, props: { retries: '1' } }, async (page) => {
			const top = async () => (await page.rect('#after')).top;
			const before = await top();
			await choose(page, '.t-upload', [picture('Mole.svg')]);
			expect(await top()).toBe(before);
			for (const next of [{ progress: 5 }, { progress: undefined, error: 'No se subió.' }, { error: undefined }]) {
				await item(page, 0, next);
				expect(await top()).toBe(before);
			}
		}));
});
