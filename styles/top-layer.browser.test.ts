import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { chromium, devices, webkit, type Browser } from 'playwright';
import { currentEngine } from '../tests/browser/harness';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const css = read('../dist/tokens.css') + read('./telar.css');
/** The background a browser puts behind what opens over the page has no color: painted, it says whether it is there. */
const painted = '::backdrop{background:rgb(255 0 0)!important}';

let browser: Browser | undefined;
afterAll(() => browser?.close());

/** Opens a page of a phone with `piece` in it, opens it with `act`, and reads the color of a corner of the page that the piece does not cover. */
async function corner(piece: string, act: string): Promise<string> {
	const engine = currentEngine();
	browser ??= await (engine === 'webkit' ? webkit : chromium).launch();
	const context = await browser.newContext({ ...(engine === 'webkit' ? devices['iPhone 13'] : {}), viewport: { width: 390, height: 664 }, deviceScaleFactor: 1 });
	const page = await context.newPage();
	try {
		await page.setContent(`<!doctype html><html><head><style>${css}${painted}</style></head><body style="margin:0"><div class="telar" data-theme="light" style="height:100vh;padding:80px 16px;background:rgb(255 255 255)">${piece}</div></body></html>`);
		await page.locator(act).click();
		await expect.poll(() => page.evaluate(() => !!document.querySelector(':popover-open'))).toBe(true);
		await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
		const shot = (await page.screenshot({ clip: { x: 380, y: 654, width: 1, height: 1 } })).toString('base64');
		return await page.evaluate(async (data) => {
			const image = new Image();
			image.src = `data:image/png;base64,${data}`;
			await image.decode();
			const canvas = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d')!;
			canvas.drawImage(image, 0, 0);
			return canvas.getImageData(0, 0, 1, 1).data.slice(0, 3).join(' ');
		}, shot);
	} finally {
		await context.close();
	}
}

const opened = (classes: string) => `<button id="open" popovertarget="piece">Abrir</button><div id="piece" popover="manual" class="${classes}">Contenido</div>`;

describe('what opens over the page and leaves it in sight', () => {
	// Safari on an iPhone cuts the page under its toolbar where a background of the whole window ends
	for (const [name, classes] of [['the wrap of a menu, a calendar or a list', 't-menu-wrap'], ['the name of a button', 't-tip is-on'], ['what catches a touch outside a held menu', 't-holdmenu-catch']])
		it(`puts no background over the page: ${name}`, async () => {
			expect(await corner(opened(classes), '#open')).toBe('255 255 255');
		});

	it('keeps the background of a dialog, which darkens the page', async () => {
		expect(await corner(opened('t-dialog'), '#open')).toBe('255 0 0');
	});
});
