import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { chromium, devices, webkit, type Browser } from 'playwright';
import { currentEngine } from '../tests/browser/harness';

const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
const css = read('../dist/tokens.css') + read('./telar.css');

let browser: Browser | undefined;
afterAll(() => browser?.close());

/** A page with no script at all: what a product's server sends before, or without, its JavaScript. */
async function open(theme: 'light' | 'dark') {
	const engine = currentEngine();
	browser ??= await (engine === 'webkit' ? webkit : chromium).launch();
	const context = await browser.newContext({ ...(engine === 'webkit' ? devices['iPhone 13'] : {}), viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
	const page = await context.newPage();
	const posts: string[] = [];
	await page.route('http://telar.test/**', (route) => {
		if (route.request().method() === 'POST') posts.push(`${new URL(route.request().url()).pathname} ${route.request().postData()}`);
		return route.fulfill({
			contentType: 'text/html',
			body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0">
<div class="telar" data-theme="${theme}" style="height:100vh;background:var(--surface)">
	<form id="edit" method="post"><input id="name" name="name" /><input name="price" required /></form>
	<button type="button" id="ask" popovertarget="confirm">Eliminar</button>
	<div class="t-veil" id="veil" style="display:none"></div>
	<div popover id="confirm" class="t-dialog" role="alertdialog">
		<h4>¿Eliminar Sección uno?</h4>
		<p>Se elimina para siempre.</p>
		<div class="t-decide">
			<button type="button" class="t-btn t-btn--text" popovertarget="confirm" popovertargetaction="hide">Cancelar</button>
			<button type="submit" form="edit" formaction="/sections/1/delete" formnovalidate class="t-btn t-btn--destructive">Eliminar</button>
		</div>
	</div>
</div></body></html>`
		});
	});
	await page.goto('http://telar.test/sheet');
	return { page, context, posts };
}

describe('a confirmation dialog as a popover, without JavaScript', () => {
	for (const theme of ['light', 'dark'] as const) {
		it(`is hidden until its button opens it, then is the dialog of Telar over its veil, and Cancel and Escape close it (${theme})`, async () => {
			const { page, context } = await open(theme);
			try {
				const shown = () => page.locator('#confirm').evaluate((dialog) => dialog.getBoundingClientRect().width > 0);
				expect(await shown()).toBe(false);
				await page.click('#ask');
				const found = await page.locator('#confirm').evaluate((dialog) => {
					const box = dialog.getBoundingClientRect();
					const style = getComputedStyle(dialog);
					const veil = getComputedStyle(document.getElementById('veil')!).backgroundColor;
					const answers = [...dialog.querySelectorAll('.t-decide > button')].map((one) => Math.round(one.getBoundingClientRect().width));
					return {
						width: Math.round(box.width),
						left: Math.round(box.left),
						middle: Math.round(box.top + box.height / 2),
						frame: [style.borderTopWidth, style.backgroundColor === getComputedStyle(dialog.parentElement!).backgroundColor, style.color === getComputedStyle(dialog.parentElement!).color],
						backdrop: getComputedStyle(dialog, '::backdrop').backgroundColor === veil,
						same: answers[0] === answers[1]
					};
				});
				expect(found).toEqual({ width: 342, left: 24, middle: 422, frame: ['0px', true, true], backdrop: true, same: true });
				await page.click('#confirm .t-btn--text');
				expect(await shown()).toBe(false);
				await page.click('#ask');
				expect(await shown()).toBe(true);
				await page.keyboard.press('Escape');
				expect(await shown()).toBe(false);
			} finally {
				await context.close();
			}
		}, 60000);
	}

	it('keeps the fields when it is cancelled, and its answer sends them to its own address without checking them', async () => {
		const { page, context, posts } = await open('light');
		try {
			await page.fill('#name', 'Uno');
			await page.click('#ask');
			await page.click('#confirm .t-btn--text');
			expect([await page.inputValue('#name'), posts]).toEqual(['Uno', []]);
			await page.click('#ask');
			await Promise.all([page.waitForNavigation(), page.click('#confirm .t-btn--destructive')]);
			expect(posts).toEqual(['/sections/1/delete name=Uno&price=']);
		} finally {
			await context.close();
		}
	}, 60000);

	it('stays in a low window, where it scrolls to its answers', async () => {
		const { page, context } = await open('light');
		try {
			await page.setViewportSize({ width: 320, height: 200 });
			await page.click('#ask');
			const found = await page.locator('#confirm').evaluate((dialog) => {
				dialog.scrollTop = 1e6;
				const [box, answer] = [dialog.getBoundingClientRect(), dialog.querySelector('.t-btn--destructive')!.getBoundingClientRect()];
				return { top: Math.round(box.top), bottom: Math.round(innerHeight - box.bottom), answer: answer.top >= box.top && answer.bottom <= box.bottom, sideways: dialog.scrollWidth > dialog.clientWidth };
			});
			expect(found).toEqual({ top: 24, bottom: 24, answer: true, sideways: false });
		} finally {
			await context.close();
		}
	}, 60000);
});
