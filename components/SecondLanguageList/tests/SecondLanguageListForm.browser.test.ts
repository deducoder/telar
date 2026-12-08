import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { render } from 'svelte/server';
import { chromium, type Browser } from 'playwright';
import SecondLanguageFormFixture from '../../../tests/repo/browser/fixtures/SecondLanguageFormFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
});

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

describe('a list in a second language in a form without JavaScript', () => {
	it('sends each name with its field name, in the order of the main list', async () => {
		bare ??= await chromium.launch();
		const context = await bare.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(SecondLanguageFormFixture);
		const posts: string[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(route.request().postData() ?? '');
			return route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			page.setDefaultTimeout(5000);
			await page.goto('http://telar.test/sizes');
			await page.locator('input[placeholder="Grande"]').fill('Large');
			await page.click('#send');
			await page.waitForTimeout(200);
			expect(posts).toHaveLength(1);
			expect(new URLSearchParams(posts[0]).getAll('tamano_en')).toEqual(['Small', '', 'Large']);
		} finally {
			await context.close();
		}
	});
});
