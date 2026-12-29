import { readFileSync } from 'node:fs';
import { chromium, type Browser } from 'playwright';
import { render } from 'svelte/server';
import { afterAll, describe, expect, it } from 'vitest';
import FileUploadFixture from '../../../tests/browser/fixtures/FileUploadFixture.svelte';
import { focused, item, says, using } from '../../../tests/browser/file-upload';
import { choose, drag, file, picture } from '../../../tests/browser/files';
import { closeHarness, type FixturePage } from '../../../tests/browser/harness';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const NAMED = { multiple: true, name: 'papeles' };
const pdf = (name: string) => file(name, 'application/pdf');
/** What the form would send. */
const travels = (page: FixturePage) => page.raw.evaluate(() => new FormData(document.querySelector('form')!).getAll('papeles').flatMap((one) => ((one as File).name ? [(one as File).name] : [])));
const draw = (given: object) => render(FileUploadFixture, { props: { given: JSON.stringify(given) } }).body;

describe('a FileUpload in a form without JavaScript', () => {
	it.each([
		['its button', {}, '.t-file-add'],
		['its zone', { dropzone: true }, '.t-file-add'],
		['one photo', { photo: true, multiple: false, accept: 'image/*' }, '.t-upload'],
		['one button', { compact: true, multiple: false }, '.t-file-one']
	])('sends what was chosen with %s', async (_, given, touched) => {
		bare ??= await chromium.launch();
		const context = await bare.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const page = await context.newPage();
		const posts: string[] = [];
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push((route.request().postDataBuffer() ?? Buffer.alloc(0)).toString('latin1'));
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${draw({ ...NAMED, ...given })}</body></html>` });
		});
		try {
			await page.goto('http://telar.test/form');
			const many = (given as { multiple?: boolean }).multiple !== false;
			const files = many ? [pdf('A.pdf'), pdf('B.pdf')] : [picture('A.svg')];
			const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click(touched)]);
			await chooser.setFiles(files);
			await Promise.all([page.waitForURL('**/send'), page.click('#send')]);
			expect([...posts[0].matchAll(/name="papeles"; filename="([^"]+)"/g)].map(([, name]) => name)).toEqual(files.map(({ name }) => name));
		} finally {
			await context.close();
		}
	});

	it('has its field ready from the server, with why it is off', () => {
		const body = draw({ ...NAMED, disabled: true, disabledReason: 'Lo sube quien administra.' });
		expect(body).toMatch(/<input[^>]*name="papeles"[^>]*>/);
		expect(body).toContain('Lo sube quien administra.');
	});
});

describe('a FileUpload in a form', () => {
	it('sends every file, chosen in several times or dropped, and none that was removed, failed or already is in the server', () =>
		using({ given: NAMED, start: [{ name: 'Acta.pdf' }] }, async (page) => {
			await choose(page, '.t-file-add', [pdf('A.pdf'), pdf('B.pdf')]);
			await choose(page, '.t-file-add', [pdf('C.pdf')]);
			expect(await travels(page)).toEqual(['A.pdf', 'B.pdf', 'C.pdf']);
			await page.raw.getByRole('button', { name: 'Quitar A.pdf' }).click();
			expect(await travels(page)).toEqual(['B.pdf', 'C.pdf']);
			await item(page, 1, { error: 'No se subió.' });
			expect(await travels(page)).toEqual(['C.pdf']);
			await item(page, 1, { error: undefined });
			expect(await travels(page)).toEqual(['B.pdf', 'C.pdf']);
			// One that is not accepted changes nothing
			await choose(page, '.t-file-add', [file('a.mov', 'video/quicktime')]);
			expect(await travels(page)).toEqual(['B.pdf', 'C.pdf']);
		}));

	it('sends what was dropped', () =>
		using({ given: NAMED, width: 1024 }, async (page) => {
			const files = await drag(page, [new URL('../README.md', import.meta.url).pathname]);
			await page.raw.evaluate(() => (window as any).change({ accept: '' }));
			await files.over('.t-file-add');
			await files.drop();
			await expect.poll(() => travels(page)).toEqual(['README.md']);
		}));

	it('already has every file in the form when the product hears what was chosen', () =>
		using({ given: NAMED, width: 1024 }, async (page) => {
			const sends = () => page.attribute('.telar', 'data-sends');
			await choose(page, '.t-file-add', [pdf('A.pdf')]);
			expect(await sends()).toBe('A.pdf');
			await choose(page, '.t-file-add', [pdf('B.pdf')]);
			expect(await sends()).toBe('A.pdf, B.pdf');
			await page.raw.evaluate(() => (window as any).change({ accept: '' }));
			const files = await drag(page, [new URL('../README.md', import.meta.url).pathname]);
			await files.over('.t-file-add');
			await files.drop();
			await expect.poll(sends).toBe('A.pdf, B.pdf, README.md');
		}));

	it('is not dropped on while its fieldset is off', () =>
		using({ given: { ...NAMED, accept: '' }, width: 1024 }, async (page) => {
			await page.raw.evaluate(() => {
				const group = Object.assign(document.createElement('fieldset'), { disabled: true });
				const piece = document.querySelector('.t-file')!;
				piece.before(group);
				group.append(piece);
			});
			const files = await drag(page, [new URL('../README.md', import.meta.url).pathname]);
			await files.over('.t-file-add');
			expect(await page.raw.locator('.t-file.is-drop').count()).toBe(0);
			await files.drop();
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect([await page.attribute('.telar', 'data-heard'), await page.raw.locator('li').count()]).toEqual(['', 0]);
		}));

	it('keeps what it had when the picker is closed with nothing chosen', () =>
		using({ given: NAMED }, async (page) => {
			await choose(page, '.t-file-add', [pdf('A.pdf')]);
			await choose(page, '.t-file-add', []);
			expect(await travels(page)).toEqual(['A.pdf']);
			expect(await page.raw.locator('li').count()).toBe(1);
		}));

	it('sends nothing without a name', () =>
		using({ given: { multiple: true } }, async (page) => {
			await choose(page, '.t-file-add', [pdf('A.pdf')]);
			expect(await page.raw.locator('input[type=file]').evaluate((one: HTMLInputElement) => one.files!.length)).toBe(0);
		}));

	it('goes back to the list it started with when the form is reset', () =>
		using({ given: NAMED, start: [{ name: 'Acta.pdf' }] }, async (page) => {
			await choose(page, '.t-file-add', [pdf('A.pdf')]);
			await page.raw.evaluate(() => document.querySelector('form')!.reset());
			await expect.poll(() => page.raw.locator('li .t-file-name').count()).toBe(1);
			expect(await travels(page)).toEqual([]);
		}));

	it('still sends the files it started with after a reset', () =>
		using({ given: NAMED }, async (page) => {
			await choose(page, '.t-file-add', [pdf('A.pdf')]);
			// A step that a person comes back to: the piece is drawn again with the list it had
			await page.raw.evaluate(() => (window as any).show(false));
			await expect.poll(() => page.raw.locator('.t-file').count()).toBe(0);
			await page.raw.evaluate(() => (window as any).show(true));
			await expect.poll(() => travels(page)).toEqual(['A.pdf']);
			await page.raw.evaluate(() => document.querySelector('form')!.reset());
			await page.raw.evaluate(() => new Promise((done) => setTimeout(() => requestAnimationFrame(done))));
			expect([await travels(page), await page.raw.locator('li').count()]).toEqual([['A.pdf'], 1]);
		}));

	it('takes what was chosen before the page ran, and says nothing in the console', async () => {
		const said: string[] = [];
		const body = draw(NAMED);
		await using(
			{
				given: NAMED,
				prepare: async (raw) => {
					raw.on('console', (message) => void (['warning', 'error'].includes(message.type()) && said.push(message.text())));
					await raw.addInitScript((body) => {
						(window as any).__drawn = body;
						// The person chooses as soon as the page is drawn, before its script takes it over
						const { set, get } = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML')!;
						Object.defineProperty(Element.prototype, 'innerHTML', {
							configurable: true,
							get,
							set(html) {
								set!.call(this, html);
								const field = html === body && this.querySelector('input[type=file]');
								if (!field) return;
								const data = new DataTransfer();
								data.items.add(new File(['x'], 'Antes.pdf', { type: 'application/pdf' }));
								field.files = data.files;
							}
						});
					}, body);
				}
			},
			async (page) => {
				await expect.poll(() => page.raw.locator('li .t-file-name').count()).toBe(1);
				expect(await travels(page)).toEqual(['Antes.pdf']);
				expect(said).toEqual([]);
				// It is not of the list the product gave: a reset takes it off
				await page.raw.evaluate(() => document.querySelector('form')!.reset());
				await expect.poll(() => page.raw.locator('li').count()).toBe(0);
				expect(await travels(page)).toEqual([]);
			}
		);
	});
});

describe('a FileUpload that is off', () => {
	it.each([
		['its button', {}, '.t-file-add'],
		['its zone', { dropzone: true }, '.t-file-add'],
		['one photo', { photo: true }, '.t-upload'],
		['one button', { compact: true }, '.t-file-one']
	])('says why in place of the hint, and is not chosen nor dropped on: %s', (_, given, touched) =>
		using({ given: { ...NAMED, ...given, disabled: true, disabledReason: 'Lo sube quien administra el negocio.' }, width: 1024 }, async (page) => {
			expect((await page.raw.locator('.t-file > [role=status]').first().textContent())?.trim()).toBe('Lo sube quien administra el negocio.');
			let opened = false;
			page.raw.on('filechooser', () => (opened = true));
			await page.raw.click(touched, { force: true });
			const address = page.raw.url();
			const files = await drag(page, [new URL('../README.md', import.meta.url).pathname]);
			await files.over(touched);
			expect(await page.raw.locator('.t-file.is-drop').count()).toBe(0);
			await files.drop();
			await page.raw.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			expect([opened, page.raw.url(), await page.attribute('.telar', 'data-heard')]).toEqual([false, address, '']);
			expect((await page.style(touched, ['opacity', 'cursor']))).toEqual({ opacity: '0.5', cursor: 'not-allowed' });
		}));

	it('lets nothing be taken off nor tried again', () =>
		using({ given: { ...NAMED, disabled: true }, props: { retries: '1' }, start: [{ name: 'A.pdf' }, { name: 'B.pdf', error: 'No se subió.' }] }, async (page) => {
			expect(await page.raw.locator('.t-file-off:disabled').count()).toBe(2);
			expect(await page.raw.locator('.t-file-again').count()).toBe(0);
			expect(await says(page)).toBe('PDF o foto, hasta 5 MB cada uno.');
		}));

	it('shows a photo that is there and opens no menu', () =>
		using({ given: { photo: true, disabled: true }, start: [{ name: 'Ana.jpg', image: '/ana.jpg' }] }, async (page) => {
			expect(await page.raw.getByRole('img', { name: 'Ana.jpg' }).count()).toBe(1);
			expect(await page.raw.locator('.t-file button').count()).toBe(0);
			await page.raw.keyboard.press('Tab');
			expect(await focused(page)).toBe('submit');
		}));
});
