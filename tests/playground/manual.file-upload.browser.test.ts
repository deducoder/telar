import { afterAll, describe, expect, it } from 'vitest';
import { file, picture } from '../browser/files';
import { closeHarness, openManual, type FixturePage } from '../browser/harness';

afterAll(closeHarness);

const TRY = 'try-file-upload';
const open = (width = 1280) => openManual('components/file-upload', { width, height: 900, touch: width < 720 });
const box = (page: FixturePage, id: string) => page.raw.locator(`[data-demo="${id}"]`);
const pick = (page: FixturePage, name: string, value: string) => box(page, TRY).getByLabel(name, { exact: true }).selectOption({ label: value });
const turn = (page: FixturePage, name: string) => box(page, TRY).getByRole('switch', { name, exact: true }).click();
const code = (page: FixturePage, id = TRY) => box(page, id).locator('pre').first().innerText();
/** Chooses files in an example with what a person touches in it. */
async function choose(page: FixturePage, id: string, label: string, files: ReturnType<typeof picture>[]) {
	const [chooser] = await Promise.all([page.raw.waitForEvent('filechooser'), box(page, id).locator('[data-stage] label').filter({ hasText: label }).last().click()]);
	await chooser.setFiles(files);
}

describe('the page of File upload in the manual', () => {
	it('is tried with a file of the person, which goes up, and with its controls, which its code says', async () => {
		const page = await open();
		try {
			const stage = box(page, TRY).locator('[data-stage]');
			await turn(page, 'Varios');
			await choose(page, TRY, 'Elegir archivos', [file('Acta.pdf', 'application/pdf'), file('Notas.txt', 'text/plain')]);
			await stage.getByRole('progressbar', { name: 'Subiendo Acta.pdf' }).waitFor();
			expect(await stage.getByRole('status').first().innerText()).toBe('«Notas.txt» no se puede usar. PDF o foto, hasta 5 MB cada uno.');
			// It ends by itself, and stays when another control changes
			await stage.getByRole('button', { name: 'Quitar Acta.pdf' }).waitFor();
			await turn(page, 'Zona para soltar');
			await stage.locator('.t-file-zone').waitFor();
			await stage.getByRole('button', { name: 'Quitar Acta.pdf' }).waitFor();
			await expect.poll(() => code(page)).toMatch(/import FileUpload, \{ type FileItem \} from '@deducoder\/telar\/components\/FileUpload\.svelte';[^]*<FileUpload[^]*multiple[^]*dropzone/);
			expect(await code(page)).not.toMatch(/\{#if|\.\.\.props|refused/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('is tried as a photo, that is removed from its menu, and as one button, that says beside it what was not accepted', async () => {
		const page = await open();
		try {
			const stage = box(page, TRY).locator('[data-stage]');
			await pick(page, 'Para', 'Una foto');
			await pick(page, 'Estado', 'Listo');
			await stage.getByRole('button', { name: 'Cambiar foto' }).click();
			await page.raw.getByRole('menuitem', { name: 'Quitar' }).click();
			await stage.locator('label').filter({ hasText: 'Agregar' }).waitFor();
			await pick(page, 'Estado', 'Vacío');
			await turn(page, 'Solo un botón');
			await choose(page, TRY, 'Agregar', [file('Notas.txt', 'text/plain')]);
			await stage.getByText('«Notas.txt» no se puede usar. JPG o PNG, hasta 5 MB.').first().waitFor();
			await choose(page, TRY, 'Agregar', [picture('Plato.png')].map((one) => ({ ...one, mimeType: 'image/png' })));
			expect(await stage.locator('small').innerText()).toBe('Plato.png');
			await expect.poll(() => code(page)).toMatch(/<div class="t-row">[^]*compact[^]*onreject=/);
		} finally {
			await page.close();
		}
	}, 60000);

	it('sends the files of its form with the rest', async () => {
		const page = await open();
		try {
			await choose(page, 'in-a-form', 'Elegir archivos', [file('Acta.pdf', 'application/pdf'), file('Plano.pdf', 'application/pdf')]);
			await box(page, 'in-a-form').getByRole('button', { name: 'Enviar' }).click();
			await box(page, 'in-a-form').getByText('Se envió con 2 archivos.').waitFor();
			await choose(page, 'in-a-form', 'Elegir archivos', [file('Recibo.pdf', 'application/pdf')]);
			expect(await box(page, 'in-a-form').getByText('Elegir archivos').isVisible()).toBe(false);
		} finally {
			await page.close();
		}
	}, 60000);

	it('tries again what failed in a row, and tells its new state under the name', async () => {
		const page = await open(390);
		try {
			const row = box(page, 'in-a-row').locator('.t-line').filter({ hasText: 'Recibo de luz' });
			expect(await row.locator('small').innerText()).toBe('No se subió.');
			await row.getByRole('button', { name: /Reintentar$/ }).click();
			await expect.poll(() => row.locator('small').innerText()).toBe('Listo');
			// The button of 44 has room for no letter
			expect(await box(page, 'in-a-row').locator('.t-file').evaluateAll((all) => all.map((one) => { const { width, height } = one.getBoundingClientRect(); return [width, height]; }))).toEqual(Array(3).fill([44, 44]));
		} finally {
			await page.close();
		}
	}, 60000);

	it('frames the photo of a profile before it goes in', async () => {
		const page = await open(390);
		try {
			const demo = box(page, 'profile-photo');
			await demo.getByRole('button', { name: 'Cambiar foto' }).click();
			const [chooser] = await Promise.all([page.raw.waitForEvent('filechooser'), page.raw.getByRole('menuitem', { name: 'Elegir otra' }).click()]);
			await chooser.setFiles([{ ...picture('Cara.svg'), mimeType: 'image/png', name: 'Cara.png' }].map((one) => ({ ...one, buffer: PNG })));
			await page.raw.getByRole('dialog', { name: 'Encuadra la foto' }).getByRole('button', { name: 'Usar foto' }).click();
			await expect.poll(() => demo.locator('.t-upload .img').getAttribute('src')).toMatch(/^blob:/);
		} finally {
			await page.close();
		}
	}, 60000);
});

/** A picture of one point, which every browser draws. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
