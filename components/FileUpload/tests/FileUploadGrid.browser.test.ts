import { afterAll, describe, expect, it } from 'vitest';
import { focused, heard, item, says, using } from '../../../tests/browser/file-upload';
import { choose, picture } from '../../../tests/browser/files';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

afterAll(closeHarness);

const GRID = { multiple: true, grid: true, label: 'Fotos del local', accept: 'image/*' };
const photos = [{ name: 'Fachada.jpg', image: '/ana.jpg' }, { name: 'Café de olla.jpg', image: '/ana.jpg' }, { name: 'Acta.pdf' }];
const cells = (page: FixturePage) => page.raw.locator('.t-file-grid > li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, top, width, height }) => ({ left, top, width, height })));

describe('what was chosen in a FileUpload with a grid', () => {
	it('goes in squares, three in a line, each with its X at its corner', () =>
		using({ given: GRID, start: [...photos, photos[0]] }, async (page) => {
			const all = await cells(page);
			for (const { width, height } of all) expect(width).toBeCloseTo(height, 1);
			expect(all[1].left - all[0].left - all[0].width).toBeCloseTo(12, 1);
			expect(all[3].top - all[0].top - all[0].height).toBeCloseTo(12, 1);
			expect(all[3].left).toBe(all[0].left);
			const off = await page.rect('.t-file-off');
			expect([off.width, all[0].left + all[0].width - off.right, off.top - all[0].top].map(Math.round)).toEqual([32, 6, 6]);
			// A picture is read by its name; a document shows it
			expect(await page.raw.getByRole('img', { name: 'Fachada.jpg' }).count()).toBe(2);
			expect(await page.raw.locator('li').nth(2).innerText()).toContain('Acta.pdf');
			await page.raw.getByRole('button', { name: 'Quitar Café de olla.jpg' }).click();
			expect(await heard(page)).toBe('remove: Café de olla.jpg');
		}));

	it('cuts the name of a document in its middle inside its square', () =>
		using({ given: GRID, start: [{ name: 'Contrato de renta del local 2026.pdf' }, photos[0]] }, async (page) => {
			const [cell, name] = [(await cells(page))[0], await page.rect('.t-file-doc .t-file-name')];
			expect(name.left).toBeGreaterThanOrEqual(cell.left);
			expect(name.right).toBeLessThanOrEqual(cell.left + cell.width);
			expect((await page.rect('.t-file-name > :nth-child(3)')).right).toBeLessThanOrEqual(name.right + 0.5);
		}));

	it('says how far it is with a ring around the X that cancels, which goes to the corner when it ends with the focus on it', () =>
		using({ given: GRID, start: [photos[0], { ...photos[1], progress: 48 }] }, async (page) => {
			const cancel = page.raw.getByRole('button', { name: 'Cancelar la subida de Café de olla.jpg' });
			const [cell, box] = [(await cells(page))[1], (await cancel.boundingBox())!];
			expect([box.width, box.x - cell.left, box.y - cell.top].map(Math.round)).toEqual([48, (cell.width - 48) / 2, (cell.height - 48) / 2].map(Math.round));
			expect(await page.raw.getByRole('progressbar', { name: 'Subiendo Café de olla.jpg' }).getAttribute('aria-valuenow')).toBe('48');
			expect(await cancel.locator('.t-file-ring').count()).toBe(1);
			await cancel.focus();
			await item(page, 1, { progress: undefined });
			await expect.poll(() => focused(page)).toBe('Quitar Café de olla.jpg');
			expect((await page.raw.getByRole('button', { name: 'Quitar Café de olla.jpg' }).boundingBox())!.width).toBe(32);
			expect(await page.raw.locator('.t-file-ring').count()).toBe(0);
		}));

	it.each([
		['a square', GRID],
		['a photo', { photo: true }],
		['a round photo', { photo: true, shape: 'round' }],
		['one button', { compact: true, photo: true }]
	])('is canceled with the X in the middle of the ring, in %s', (_, given) =>
		using({ given, start: [{ ...photos[0], progress: 48 }] }, async (page) => {
			const ring = await page.rect('.t-file-off .t-file-ring');
			await page.raw.mouse.click(ring.left + ring.width / 2, ring.top + ring.height / 2);
			expect(await heard(page)).toBe('remove: Fachada.jpg');
			expect(await page.raw.locator('.t-file-ring').count()).toBe(0);
		}));

	it('moves nothing around as one goes up, is tried again and ends, and only the words of what failed take a line', () =>
		using({ given: GRID, props: { retries: '1' }, start: photos }, async (page) => {
			const after = async () => (await page.rect('#after')).top;
			const [squares, under] = [await cells(page), await after()];
			for (const next of [{ progress: 0 }, { progress: 70 }, { progress: undefined, error: 'No se subió.' }, { progress: 1, error: undefined }, { progress: undefined }]) {
				await item(page, 1, next);
				expect(await cells(page)).toEqual(squares);
				if (!('error' in next) || !next.error) expect(await after()).toBe(under);
				else {
					// Its symbol goes in the line of the words, which is as high without it
					const words = () => page.rect('.t-file-failed > .t-help');
					const { height } = await words();
					await page.raw.locator('.t-file-failed .t-ico').evaluate((one: SVGElement) => (one.style.display = 'none'));
					expect((await words()).height).toBe(height);
					expect(await after()).toBeGreaterThan(under);
				}
			}
		}));

	it('is tried again on its square when it fails, and which one it was and what happened go under them', () =>
		using({ given: GRID, props: { retries: '1' }, start: photos }, async (page) => {
			await item(page, 1, { error: 'No se subió.' });
			await page.raw.getByRole('button', { name: 'Reintentar Café de olla.jpg' }).click();
			expect(await heard(page)).toBe('retry: Café de olla.jpg');
			expect(await page.raw.locator('.t-file-failed').innerText()).toBe('Café de olla.jpg: no se subió.');
			expect(await page.raw.locator('.t-file-failed .t-ico').count()).toBe(1);
			expect(await page.raw.getByRole('button', { name: 'Quitar Café de olla.jpg' }).count()).toBe(1);
		}));

	it.each(['326', '320', '290', '240'])('does not lay its X over what tries again in a narrow square, in %s of width', (wide) =>
		using({ given: GRID, props: { retries: '1', wide }, start: photos.map((one) => ({ ...one, error: 'No se subió.' })) }, async (page) => {
			const [off, again, cell] = [await page.rect('.t-file-off'), await page.rect('.t-file-retry'), (await cells(page))[0]];
			expect(cell.width).toBeGreaterThanOrEqual(84);
			// Both are round: they touch when their centers are closer than their radiuses
			const middle = ({ left, top, width }: typeof off) => [left + width / 2, top + width / 2];
			const [[x, y], [toX, toY]] = [middle(off), middle(again)];
			expect(Math.hypot(x - toX, y - toY)).toBeGreaterThanOrEqual((off.width + again.width) / 2);
			expect(again.bottom).toBeLessThanOrEqual(cell.top + cell.height);
		}));
});

describe('the zone of a FileUpload', () => {
	it('goes across with nothing chosen, and is one more square after the first photo', () =>
		using({ given: { ...GRID, dropzone: true, max: 3 } }, async (page) => {
			const zone = await page.rect('.t-file-zone');
			expect([zone.width, zone.height]).toEqual([328, 112]);
			expect(await page.raw.locator('.t-file-zone').innerText()).toBe('Elegir archivos');
			await choose(page, '.t-file-zone', [picture('Uno.svg')]);
			const [first, last] = await cells(page);
			expect(await page.rect('.t-file-zone')).toMatchObject({ left: last.left, top: last.top, width: last.width, height: last.height });
			expect(last.top).toBe(first.top);
			expect(await page.raw.locator('.t-file-zone').innerText()).toBe('Agregar');
			await choose(page, '.t-file-zone', [picture('Dos.svg'), picture('Tres.svg')]);
			// They are all there: nothing more is offered
			expect(await page.raw.locator('.t-file-zone').count()).toBe(0);
			expect(await page.raw.locator('.t-file-grid > li').count()).toBe(3);
			expect(await says(page)).toBe('PDF o foto, hasta 5 MB cada uno.');
		}));

	it('stays over the rows when there is no grid', () =>
		using({ given: { multiple: true, dropzone: true }, start: [{ name: 'Acta.pdf' }] }, async (page) => {
			expect((await page.rect('.t-file-zone')).width).toBe(328);
			expect((await page.rect('.t-file-zone')).bottom).toBeLessThan((await page.rect('.t-file-rows')).top);
		}));
});
