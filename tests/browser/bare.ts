import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

let browser: Browser | undefined;

export async function closeBare(): Promise<void> {
	await browser?.close();
	browser = undefined;
}

/** What a form sends without JavaScript: opens the page the server drew, with the styles of Telar and no script, does `act` in it and gives each field that was sent, in its order. */
export async function sentWithoutScript(body: string, act: (page: Page) => Promise<void>): Promise<[string, string][]> {
	browser ??= await chromium.launch();
	const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
	try {
		const page = await context.newPage();
		page.setDefaultTimeout(5000);
		const css = read('../../dist/tokens.css') + read('../../styles/telar.css');
		await page.route('http://telar.test/**', (route) => route.fulfill({ contentType: 'text/html; charset=utf-8', body: `<!doctype html><html><head><style>${css}</style></head><body style="margin:0">${body}</body></html>` }));
		await page.goto('http://telar.test/form');
		await act(page);
		const [sent] = await Promise.all([page.waitForRequest((request) => request.method() === 'POST'), page.click('button[type="submit"]')]);
		return [...new URLSearchParams(sent.postData() ?? '')];
	} finally {
		await context.close();
	}
}
