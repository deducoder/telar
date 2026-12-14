import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, webkit, devices, type Browser } from 'playwright';
import { closeHarness, currentEngine, openFixture } from '../../../tests/repo/browser/harness';
import SheetPhotoFormFixture from '../../../tests/repo/browser/fixtures/SheetPhotoFormFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
/** A real PNG of one pixel. */
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const photo = { name: 'platillo.png', mimeType: 'image/png', buffer: PNG };

describe('a sheet that saves, as a native form', () => {
	it('sends its photo and its other fields together in one submit without JavaScript', async () => {
		const engine = currentEngine();
		bare ??= await (engine === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ ...(engine === 'webkit' ? devices['iPhone 13'] : {}), viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(SheetPhotoFormFixture);
		const posts: Buffer[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(route.request().postDataBuffer() ?? Buffer.alloc(0));
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			page.setDefaultTimeout(5000);
			await page.goto('http://telar.test/dish/1');
			await page.setInputFiles('input[type="file"][name="foto"]', photo);
			await Promise.all([page.waitForNavigation(), page.click('.t-sheet-head button[type="submit"]')]);
			expect(posts).toHaveLength(1);
			const sent = posts[0].toString('latin1');
			expect(sent).toMatch(/name="foto"; filename="platillo\.png"\r\nContent-Type: image\/png/);
			// WebKit hands Playwright the parts of a multipart body without the bytes of a file; Chromium hands them all
			if (engine === 'chromium') expect(sent).toContain(PNG.toString('latin1'));
			expect(sent).toMatch(/name="nombre"\r\n\r\nMole\r\n/);
		} finally {
			await context.close();
		}
	});

	it('lets the product take the same submit with JavaScript and read the photo and the fields from its form', async () => {
		const page = await openFixture('SheetPhotoFormFixture', { props: { enhanced: 'yes' } });
		try {
			await page.raw.setInputFiles('input[type="file"][name="foto"]', photo);
			await page.raw.waitForSelector('.t-upload img');
			await page.raw.click('.t-sheet-head button[type="submit"]');
			await page.raw.waitForFunction(() => document.getElementById('sent')!.textContent !== '');
			expect(JSON.parse((await page.raw.textContent('#sent'))!)).toEqual([
				['nombre', 'Mole'],
				['foto', `platillo.png:${PNG.length}`]
			]);
			expect(page.raw.url()).not.toContain('/dish');
		} finally {
			await page.close();
		}
	});
});
