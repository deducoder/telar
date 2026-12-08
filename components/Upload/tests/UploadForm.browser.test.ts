import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, type Browser } from 'playwright';
import { closeHarness, openFixture } from '../../../tests/repo/browser/harness';
import UploadFormFixture from '../../../tests/repo/browser/fixtures/UploadFormFixture.svelte';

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
			await page.click('#send');
			await page.waitForTimeout(200);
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
