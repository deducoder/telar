import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { heard, says, using } from '../../../tests/browser/file-upload';
import { drag } from '../../../tests/browser/files';
import { closeHarness, nativeTouch, type FixturePage } from '../../../tests/browser/harness';

let folder = '';
const at = (name: string) => join(folder, name);
beforeAll(() => {
	folder = mkdtempSync(join(tmpdir(), 'telar-drop-'));
	for (const name of ['A.pdf', 'B.pdf', 'C.pdf', 'Video.mov', 'Sin tipo']) writeFileSync(at(name), 'x'.repeat(1000));
	writeFileSync(at('Vacío.pdf'), '');
	mkdirSync(at('Carpeta'));
});
afterAll(async () => {
	await closeHarness();
	rmSync(folder, { recursive: true, force: true });
});

const names = (page: FixturePage) => page.raw.locator('li .t-file-name').evaluateAll((all) => all.map((one) => (one as HTMLElement).title));
/** What says that they can be dropped, once it is at rest. */
const outlined = (page: FixturePage) => page.raw.locator('.t-file').evaluate((one) => getComputedStyle(one, '::before').opacity);

describe('files dropped on a FileUpload', () => {
	for (const [what, given] of [['its button', { multiple: true }], ['its zone', { multiple: true, dropzone: true }]] as const) {
		it(`go in as if they were chosen, over ${what}, and an outline says so before they are dropped`, () =>
			using({ given, width: 1024 }, async (page) => {
				const files = await drag(page, [at('A.pdf'), at('B.pdf')]);
				expect(await outlined(page)).toBe('0');
				await files.over('.t-file-add');
				await expect.poll(() => outlined(page)).toBe('1');
				// Over another of its elements it is still there
				await files.over('.t-label');
				await files.over('.t-help');
				expect(await page.raw.locator('.t-file.is-drop').count()).toBe(1);
				await files.drop();
				await expect.poll(() => names(page)).toEqual(['A.pdf', 'B.pdf']);
				await expect.poll(() => outlined(page)).toBe('0');
				expect(await heard(page)).toBe('select: A.pdf, B.pdf');
			}));
	}

	it('leave no outline when they go away', () =>
		using({ given: { multiple: true }, width: 1024 }, async (page) => {
			const files = await drag(page, [at('A.pdf')]);
			await files.over('.t-file-add');
			await files.leave();
			await expect.poll(() => page.raw.locator('.t-file.is-drop').count()).toBe(0);
			expect(await names(page)).toEqual([]);
		}));

	it('are checked as the ones that are chosen: their type, how many fit, and an empty one', () =>
		using({ given: { multiple: true, max: 2 }, width: 1024 }, async (page) => {
			const files = await drag(page, ['Video.mov', 'Vacío.pdf', 'A.pdf', 'B.pdf'].map(at));
			await files.over('.t-file-add');
			await files.drop();
			await expect.poll(() => names(page)).toEqual(['Vacío.pdf', 'A.pdf']);
			expect(await says(page)).toBe('«Video.mov» no se puede usar. PDF o foto, hasta 5 MB cada uno. No entró 1 archivo. El máximo es 2.');
			expect(await page.raw.locator('small').allInnerTexts()).toEqual(['PDF, 0 KB', 'PDF, 1 KB']);
		}));

	it('are only the first one where one fits, and it says how many did not go in', () =>
		using({ width: 1024 }, async (page) => {
			const files = await drag(page, ['A.pdf', 'B.pdf', 'C.pdf'].map(at));
			await files.over('.t-file-add');
			await files.drop();
			await expect.poll(() => names(page)).toEqual(['A.pdf']);
			expect(await says(page)).toBe('No entraron 2 archivos. Solo cabe uno.');
		}));

	// WebKit cannot be sent a folder
	it.runIf(nativeTouch())('are never a folder, also where any type is accepted', () =>
		using({ given: { multiple: true, accept: '', hint: '' }, width: 1024 }, async (page) => {
			const files = await drag(page, ['Carpeta', 'Sin tipo'].map(at));
			await files.over('.t-file-add');
			await files.drop();
			await expect.poll(() => names(page)).toEqual(['Sin tipo']);
			expect(await says(page)).toBe('«Carpeta» no se puede usar.');
		}));

	it('do nothing when they are all there, and the browser does not open them in place of the page', () =>
		using({ start: [{ name: 'Acta.pdf' }], width: 1024 }, async (page) => {
			const address = page.raw.url();
			const files = await drag(page, [at('A.pdf')]);
			await files.over('li');
			expect(await page.raw.locator('.t-file.is-drop').count()).toBe(0);
			await files.drop();
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect(page.raw.url()).toBe(address);
			expect(await names(page)).toEqual(['Acta.pdf']);
			expect(await heard(page)).toBe('');
		}));
});
