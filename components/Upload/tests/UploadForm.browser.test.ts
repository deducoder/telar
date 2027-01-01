import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, type Browser } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/browser/harness';
import UploadFormFixture from '../../../tests/browser/fixtures/UploadFormFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
/** A real PNG of one pixel. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const photo = { name: 'platillo.png', mimeType: 'image/png', buffer: PNG };

describe('Upload in a form without JavaScript', () => {
	it('sends the photo chosen with the form', async () => {
		bare ??= await chromium.launch();
		const context = await bare.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(UploadFormFixture);
		const posts: Buffer[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(route.request().postDataBuffer() ?? Buffer.alloc(0));
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			page.setDefaultTimeout(5000);
			await page.goto('http://telar.test/dish');
			const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('.t-upload')]);
			await chooser.setFiles(photo);
			// The page that answers the form is the last thing that comes of it
			await Promise.all([page.waitForEvent('load'), page.click('#send')]);
			expect(posts).toHaveLength(1);
			expect(posts[0].toString('latin1')).toMatch(/name="foto"; filename="platillo\.png"/);
		} finally {
			await context.close();
		}
	});
});

describe('Upload in a form with JavaScript', () => {
	it('keeps the photo chosen in its field after it shows it, so the form sends it', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', photo);
			await page.raw.waitForSelector('.t-upload img');
			expect(await page.evaluate<string>(`(new FormData(document.getElementById('form')).get('foto') || {}).name || ''`)).toBe('platillo.png');
		} finally {
			await page.close();
		}
	});

	it('leaves out of the form a file it rejects', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', { name: 'menu.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
			await page.raw.waitForSelector('.t-help--error');
			expect(await page.evaluate<number>(`(new FormData(document.getElementById('form')).get('foto') || {}).size || 0`)).toBe(0);
		} finally {
			await page.close();
		}
	});

	it('keeps sending the photo it shows when a file chosen after it is rejected', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', photo);
			await page.raw.waitForSelector('.t-upload img');
			await page.raw.setInputFiles('input[type="file"][name="foto"]', { name: 'menu.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF') });
			await page.raw.waitForSelector('.t-help--error');
			expect(await page.evaluate<string>(`(new FormData(document.getElementById('form')).get('foto') || {}).name || ''`)).toBe('platillo.png');
		} finally {
			await page.close();
		}
	});

	it('keeps sending the photo it shows when the picker is cancelled', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', photo);
			await page.raw.waitForSelector('.t-upload img');
			await page.evaluate(`(() => { const input = document.querySelector('input[name="foto"]'); input.value = ''; input.dispatchEvent(new Event('change', { bubbles: true })); })()`);
			expect(await page.evaluate<string>(`(new FormData(document.getElementById('form')).get('foto') || {}).name || ''`)).toBe('platillo.png');
		} finally {
			await page.close();
		}
	});

	it('empties its field when the product says the upload failed, so the same photo can be chosen again', async () => {
		const page = await openFixture('UploadFormFixture', { props: { error: 'No se pudo subir.' } });
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', photo);
			await page.raw.waitForSelector('.t-help--error');
			expect(await page.evaluate<number>(`document.querySelector('input[name="foto"]').files.length`)).toBe(0);
		} finally {
			await page.close();
		}
	});
});

describe('Upload in a field of a form', () => {
	it('centers the box in its field, with its label above and its help below', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			const field = await page.rect('#form > .t-field');
			const middle = field.left + field.width / 2;
			const label = await page.rect('#form > .t-field > .t-label');
			const box = await page.rect('#form .t-upload');
			const help = await page.rect('#form > .t-field > .t-help');
			for (const [what, rect] of [['label', label], ['box', box], ['help', help]] as const) {
				expect(Math.abs(rect.left + rect.width / 2 - middle), what).toBeLessThanOrEqual(1);
			}
			expect(label.bottom).toBeLessThanOrEqual(box.top);
			expect(help.top).toBeGreaterThanOrEqual(box.bottom);
			expect(await page.evaluate<string>(`document.querySelector('#form .t-label').textContent`)).toBe('Foto del platillo');
		} finally {
			await page.close();
		}
	});
});

describe('a photo chosen in Upload in a form', () => {
	for (const [shape, round, at] of [['square', '', 120 - 16 + 16 * Math.SQRT1_2], ['round', '1', 60 + 60 * Math.SQRT1_2]] as const) {
		it(`centers its camera on the outline of its corner at 45 degrees, and the help starts below it (${shape})`, async () => {
			const page = await openFixture('UploadFormFixture', { props: { round, image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3Crect width="1" height="1" fill="%23a9c4b0"/%3E%3C/svg%3E' } });
			try {
				const box = await page.rect('#form .t-upload');
				const cam = await page.rect('#form .t-upload-cam');
				const help = await page.rect('#form > .t-field > .t-help');
				const field = await page.rect('#form > .t-field');
				expect(cam.width).toBe(36);
				expect(Math.abs(cam.left + cam.width / 2 - (box.left + at))).toBeLessThanOrEqual(1);
				expect(Math.abs(cam.top + cam.height / 2 - (box.top + at))).toBeLessThanOrEqual(1);
				expect(help.top).toBeGreaterThanOrEqual(cam.bottom);
				expect(cam.right).toBeLessThanOrEqual(field.right);
			} finally {
				await page.close();
			}
		});
	}
});

describe('Upload disabled in a form', () => {
	it('is drawn at half and a tap opens no picker', async () => {
		const page = await openFixture('UploadFormFixture', { props: { disabled: '1' } });
		try {
			expect(await page.evaluate(() => getComputedStyle(document.querySelector('#form .t-upload')!).opacity)).toBe('0.5');
			const opened: Promise<string>[] = [];
			page.raw.on('filechooser', (chooser) => opened.push(chooser.element().evaluate((one) => one.id)));
			await page.raw.click('#form .t-upload', { force: true });
			await page.quiet();
			// A picker is opened by the browser, in its own time: the one of another field, asked for afterwards, is the only one that comes
			await page.raw.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<input type="file" id="other">'));
			await Promise.all([page.raw.waitForEvent('filechooser'), page.raw.click('#other')]);
			expect(await Promise.all(opened)).toEqual(['other']);
			expect(await page.evaluate(() => getComputedStyle(document.querySelector('#form .t-upload')!).cursor)).toBe('not-allowed');
		} finally {
			await page.close();
		}
	});
});

describe('the focus of Upload in a form', () => {
	it('draws the ring of Telar around the box when the keyboard reaches its field', async () => {
		const page = await openFixture('UploadFormFixture');
		try {
			await page.raw.keyboard.press('Tab');
			expect(await page.evaluate<string>(`document.activeElement.getAttribute('name')`)).toBe('foto');
			expect(await page.evaluate<string>(`getComputedStyle(document.querySelector('#form .t-upload')).outlineStyle`)).toBe('solid');
		} finally {
			await page.close();
		}
	});
});

describe('the camera of Upload in a form with another radius', () => {
	it('stays on the outline of the corner at 45 degrees', async () => {
		const page = await openFixture('UploadFormFixture', { props: { image: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E' } });
		try {
			await page.evaluate(`document.querySelector('.telar').style.setProperty('--radius-card', '24px')`);
			const box = await page.rect('#form .t-upload');
			const cam = await page.rect('#form .t-upload-cam');
			const help = await page.rect('#form > .t-field > .t-help');
			const at = 120 - 24 + 24 * Math.SQRT1_2;
			expect(Math.abs(cam.left + cam.width / 2 - (box.left + at))).toBeLessThanOrEqual(1);
			expect(Math.abs(cam.top + cam.height / 2 - (box.top + at))).toBeLessThanOrEqual(1);
			expect(help.top).toBeGreaterThanOrEqual(cam.bottom);
		} finally {
			await page.close();
		}
	});
});
