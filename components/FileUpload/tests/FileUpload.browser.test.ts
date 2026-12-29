import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, type OpenOptions } from '../../../tests/browser/harness';
import { choose, file, picture } from '../../../tests/browser/files';

afterAll(closeHarness);

/** Opens the fixture, gives it to the test and closes it. */
async function using(options: Omit<OpenOptions, 'props'> & { given?: object; start?: object[]; props?: Record<string, string> }, test: (page: FixturePage) => Promise<void>): Promise<void> {
	const { given = {}, start, props = {}, ...rest } = options;
	const page = await openFixture('FileUploadFixture', { ...rest, props: { given: JSON.stringify(given), ...(start ? { start: JSON.stringify(start) } : {}), ...props } });
	try {
		await test(page);
	} finally {
		await page.close();
	}
}

const ADD = '.t-file-add';
const heard = (page: FixturePage) => page.attribute('.telar', 'data-heard');
const says = (page: FixturePage) => page.raw.locator('.t-file > [role=status]').innerText();
const names = (page: FixturePage) => page.raw.locator('li .t-file-name').evaluateAll((all) => all.map((one) => (one as HTMLElement).title));
const list = (page: FixturePage) => page.raw.evaluate(() => (window as any).list());
const pdf = file('Contrato.pdf', 'application/pdf', 1_240_000);

describe('FileUpload with nothing chosen', () => {
	it('is a button under its name, with what it accepts under it, and opens the picker of the system', () =>
		using({}, async (page) => {
			const field = page.raw.locator('input[type=file]');
			expect(await field.getAttribute('accept')).toBe('application/pdf,image/*');
			expect(await field.evaluate((one: HTMLInputElement) => one.multiple)).toBe(false);
			await page.raw.getByRole('group', { name: 'Documentos' }).waitFor();
			expect(await page.raw.locator(ADD).innerText()).toBe('Elegir archivo');
			expect(await says(page)).toBe('PDF o foto, hasta 5 MB cada uno.');
			const [name, add, help] = [await page.rect('.t-label'), await page.rect(ADD), await page.rect('.t-help')];
			expect([add.height, add.left - name.left, add.top - name.bottom, help.top - add.bottom]).toEqual([48, 0, 8, 8]);
			await choose(page, ADD, [pdf]);
			expect(await names(page)).toEqual(['Contrato.pdf']);
		}));

	it('is reached with the keyboard, where its name and its button are heard with what it accepts, and draws its ring on the button', () =>
		using({ given: { multiple: true } }, async (page) => {
			const field = page.raw.locator('input[type=file]');
			expect(await field.evaluate((one) => one.getAttribute('aria-labelledby')!.split(' ').map((id) => document.getElementById(id)!.textContent))).toEqual(['Documentos', 'Elegir archivos']);
			await field.focus();
			await page.raw.keyboard.press('Shift+Tab');
			await page.raw.keyboard.press('Tab');
			expect(await field.evaluate((one) => one === document.activeElement)).toBe(true);
			expect(await field.evaluate((one) => document.getElementById(one.getAttribute('aria-describedby')!)!.textContent)).toBe('PDF o foto, hasta 5 MB cada uno.');
			expect((await page.style(ADD, ['outlineStyle', 'outlineWidth'])).outlineStyle).toBe('solid');
		}));
});

describe('what was chosen in a FileUpload', () => {
	it('goes in rows with its name, its type and what it weighs, and a picture is seen', () =>
		using({ given: { multiple: true } }, async (page) => {
			await choose(page, ADD, [pdf, picture('Fachada.svg')]);
			expect(await names(page)).toEqual(['Contrato.pdf', 'Fachada.svg']);
			expect(await page.raw.locator('.t-file-rows small').allInnerTexts()).toEqual(['PDF, 1.2 MB', 'Foto, 1 KB']);
			await page.raw.waitForFunction(() => (document.querySelector('.t-file-lead img') as HTMLImageElement)?.naturalWidth > 0);
			expect(await page.raw.locator('.t-file-lead').first().locator('img').count()).toBe(0);
			expect(await page.raw.locator('li').evaluateAll((all) => all.map((one) => one.getBoundingClientRect().height))).toEqual([64, 64]);
			// One more goes after them
			await choose(page, ADD, [file('Otro.pdf', 'application/pdf')]);
			expect(await names(page)).toEqual(['Contrato.pdf', 'Fachada.svg', 'Otro.pdf']);
			expect(await heard(page)).toBe('select: Contrato.pdf, Fachada.svg | select: Otro.pdf');
		}));

	it('is added to the list of the product with its file and its picture, and one is taken off with its X', () =>
		using({ given: { multiple: true } }, async (page) => {
			await choose(page, ADD, [pdf, picture('Fachada.svg')]);
			expect(await list(page)).toEqual([
				{ name: 'Contrato.pdf', size: 1_240_000, file: true },
				{ name: 'Fachada.svg', size: expect.any(Number), image: expect.stringMatching(/^blob:/), file: true }
			]);
			const { image } = (await list(page))[1];
			const alive = () => page.raw.evaluate((url) => fetch(url).then(() => true, () => false), image);
			expect(await alive()).toBe(true);
			await page.raw.getByRole('button', { name: 'Quitar Fachada.svg' }).click();
			expect(await names(page)).toEqual(['Contrato.pdf']);
			expect(await heard(page)).toContain('remove: Fachada.svg');
			expect(await list(page)).toHaveLength(1);
			// Its picture is released
			await expect.poll(alive).toBe(false);
		}));

	it('draws its picture again when it comes back to the page, and releases it when it goes', () =>
		using({ given: { multiple: true } }, async (page) => {
			await choose(page, ADD, [picture('Fachada.svg')]);
			const before = (await list(page))[0].image;
			await page.raw.evaluate(() => (window as any).show(false));
			await page.raw.waitForFunction(() => !document.querySelector('.t-file'));
			expect((await list(page))[0].image).toBeUndefined();
			expect(await page.raw.evaluate((url) => fetch(url).then(() => true, () => false), before)).toBe(false);
			await page.raw.evaluate(() => (window as any).show(true));
			await page.raw.waitForFunction(() => (document.querySelector('.t-file-lead img') as HTMLImageElement)?.naturalWidth > 0);
			expect((await list(page))[0].image).toMatch(/^blob:/);
		}));

	it('follows the list of a product that does not bind it', () =>
		using({ given: { multiple: true }, start: [{ name: 'Acta.pdf', size: 500_000 }], props: { keeps: '1' } }, async (page) => {
			await choose(page, ADD, [pdf]);
			expect(await names(page)).toEqual(['Acta.pdf', 'Contrato.pdf']);
			await page.raw.evaluate(() => (window as any).put([{ name: 'Acta.pdf', size: 500_000 }, { name: 'Firmado.pdf' }]));
			expect(await names(page)).toEqual(['Acta.pdf', 'Firmado.pdf']);
			expect(await page.raw.locator('small').allInnerTexts()).toEqual(['PDF, 500 KB', 'PDF']);
		}));

	it('gives the focus of an X to the one that takes its place, to the last one or to the button', () =>
		using({ given: { multiple: true }, start: ['A.pdf', 'B.pdf', 'C.pdf'].map((name) => ({ name })) }, async (page) => {
			const focused = () => page.raw.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? (document.activeElement as HTMLInputElement).type);
			await page.raw.getByRole('button', { name: 'Quitar B.pdf' }).focus();
			await page.raw.keyboard.press('Enter');
			expect(await focused()).toBe('Quitar C.pdf');
			await page.raw.keyboard.press('Enter');
			await expect.poll(focused).toBe('Quitar A.pdf');
			await page.raw.keyboard.press('Enter');
			await expect.poll(focused).toBe('file');
		}));
});

describe('a file that a FileUpload does not accept', () => {
	it('does not go in, and it says which one it was and what is accepted', () =>
		using({ given: { multiple: true } }, async (page) => {
			await choose(page, ADD, [file('Video.mov', 'video/quicktime'), pdf]);
			expect(await names(page)).toEqual(['Contrato.pdf']);
			expect(await says(page)).toBe('«Video.mov» no se puede usar. PDF o foto, hasta 5 MB cada uno.');
			expect(await page.raw.locator('.t-help--error .t-ico').count()).toBe(1);
			await choose(page, ADD, [file('Plano.pdf', 'application/pdf', 5_000_001)]);
			expect(await says(page)).toBe('«Plano.pdf» no se puede usar. PDF o foto, hasta 5 MB cada uno.');
			await choose(page, ADD, [1, 2, 3].map((n) => file(`${n}.mov`, 'video/quicktime')));
			expect(await says(page)).toBe('«1.mov» y 2 más no se pueden usar. PDF o foto, hasta 5 MB cada uno.');
			expect(await heard(page)).toBe('select: Contrato.pdf');
			// It goes with the next one that is accepted
			await choose(page, ADD, [file('Plano.pdf', 'application/pdf')]);
			expect(await says(page)).toBe('PDF o foto, hasta 5 MB cada uno.');
		}));

	it('takes no room that what follows did not have', () =>
		using({ given: { hint: 'PDF, hasta 5 MB.', accept: 'application/pdf' } }, async (page) => {
			const before = (await page.rect('#after')).top;
			await choose(page, ADD, [file('a.mov', 'video/quicktime')]);
			expect(await says(page)).toContain('no se puede usar');
			expect((await page.rect('#after')).top).toBe(before);
		}));
});

describe('how many files fit in a FileUpload', () => {
	const pages = (count: number, from = 1) => Array.from({ length: count }, (_, place) => file(`${from + place}.pdf`, 'application/pdf'));

	it('lets the first ones in when more are chosen at once, and says how many did not', () =>
		using({ given: { multiple: true, max: 3 } }, async (page) => {
			await choose(page, ADD, pages(1));
			await choose(page, ADD, pages(5, 2));
			expect(await names(page)).toEqual(['1.pdf', '2.pdf', '3.pdf']);
			expect(await says(page)).toBe('No entraron 3 archivos. El máximo es 3.');
			expect(await heard(page)).toBe('select: 1.pdf | select: 2.pdf, 3.pdf');
		}));

	it('says both which one is not accepted and how many did not fit', () =>
		using({ given: { multiple: true, max: 1 } }, async (page) => {
			await choose(page, ADD, [file('a.mov', 'video/quicktime'), ...pages(2)]);
			expect(await says(page)).toBe('«a.mov» no se puede usar. PDF o foto, hasta 5 MB cada uno. No entró 1 archivo. Solo cabe uno.');
		}));

	it('offers no more when they are all there, and does again when one is taken off', () =>
		using({ given: { multiple: true, max: 2 } }, async (page) => {
			await choose(page, ADD, pages(2));
			expect(await page.raw.locator(ADD).count()).toBe(0);
			expect(await page.raw.locator('input[type=file]').isVisible()).toBe(false);
			expect(await says(page)).toBe('PDF o foto, hasta 5 MB cada uno.');
			await page.raw.getByRole('button', { name: 'Quitar 1.pdf' }).click();
			await choose(page, ADD, pages(1, 7));
			expect(await names(page)).toEqual(['2.pdf', '7.pdf']);
		}));

	it('is one without `multiple`', () =>
		using({}, async (page) => {
			await choose(page, ADD, pages(1));
			expect(await page.raw.locator(ADD).count()).toBe(0);
		}));
});

describe('the name of a file', () => {
	it('is cut in the middle when it does not fit, with its end in sight, and is whole for a screen reader', () =>
		using({ props: { wide: '260' }, start: [{ name: 'Contrato de renta del local de la esquina 2026.pdf', size: 1 }] }, async (page) => {
			const [row, start, end] = [await page.rect('.t-file-text'), await page.rect('.t-file-name > :nth-child(2)'), await page.rect('.t-file-name > :nth-child(3)')];
			expect(await page.raw.locator('.t-file-name > :nth-child(3)').innerText()).toBe('2026.pdf');
			expect(end.right).toBeLessThanOrEqual(row.right + 0.5);
			expect(end.left).toBeCloseTo(start.right, 0);
			expect(await page.raw.locator('.t-file-name > :nth-child(2)').evaluate((one) => one.scrollWidth > one.clientWidth)).toBe(true);
			expect(await page.raw.locator('.t-file-name > .t-vh').textContent()).toBe('Contrato de renta del local de la esquina 2026.pdf');
		}));
});
