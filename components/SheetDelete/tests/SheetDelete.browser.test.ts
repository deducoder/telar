import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { render } from 'svelte/server';
import { chromium, devices, webkit, type Browser } from 'playwright';
import { closeHarness, currentEngine, openFixture, behaviorThemes } from '../../../tests/repo/browser/harness';
import SheetDeleteFixture from '../../../tests/repo/browser/fixtures/SheetDeleteFixture.svelte';

let bare: Browser | undefined;
afterAll(async () => {
	await bare?.close();
	await closeHarness();
});

/** Where the confirmation sits and how its answers measure, and whether it is the thing on top at its middle. */
const confirmation = () => {
	const dialog = [...document.querySelectorAll<HTMLElement>('.t-dialog[role="alertdialog"]')].find((one) => one.getBoundingClientRect().width > 0)!;
	const box = dialog.getBoundingClientRect();
	const answers = [...dialog.querySelectorAll('.t-decide > button')].map((one) => [one.textContent!.trim(), Math.round(one.getBoundingClientRect().width)]);
	return { onTop: dialog.contains(document.elementFromPoint(box.left + box.width / 2, box.top + 20)), answers };
};

for (const theme of behaviorThemes) {
	describe(`SheetDelete in a sheet (${theme})`, () => {
		it('opens its confirmation over the sheet with two answers of the same width, and Cancel leaves the sheet as it was', async () => {
			const page = await openFixture('SheetDeleteFixture', { width: 390, height: 844, theme });
			try {
				await page.raw.fill('#name', 'Sección uno');
				await page.raw.click('.t-sheet-delete > button');
				await page.raw.waitForTimeout(500);
				const found = await page.raw.evaluate(confirmation);
				expect(found.onTop).toBe(true);
				expect(found.answers.map(([text]) => text)).toEqual(['Cancelar', 'Eliminar']);
				expect(found.answers[0][1]).toBe(found.answers[1][1]);
				await page.raw.click('.t-dialog:not([popover]) .t-decide > .t-btn--secondary');
				await page.raw.locator('.t-dialog:not([popover])').waitFor({ state: 'detached' });
				expect(await page.raw.locator('.t-sheet').count()).toBe(1);
				expect(await page.raw.inputValue('#name')).toBe('Sección uno');
				await page.raw.click('.t-sheet-delete > button');
				await page.raw.click('.t-dialog:not([popover]) .t-btn--destructive');
				await page.raw.locator('#gone').waitFor();
			} finally {
				await page.close();
			}
		}, 60000);

		it('sends the form of the sheet to formaction when it is confirmed, even with a required field empty', async () => {
			const page = await openFixture('SheetDeleteFixture', { width: 390, height: 844, theme, props: { deleted: '/sections/1/delete' } });
			try {
				await page.raw.click('.t-sheet-delete > button');
				const sent = page.raw.waitForRequest((request) => request.url().endsWith('/sections/1/delete'));
				await page.raw.click('.t-dialog:not([popover]) .t-btn--destructive');
				expect((await sent).method()).toBe('POST');
			} finally {
				await page.close();
			}
		}, 60000);

		for (const ends of ['onsubmit', 'none'] as const) {
			it(`deletes through formaction, and never saves, in a sheet whose check ${ends === 'onsubmit' ? 'calls onsubmit' : 'is missing'}`, async () => {
				const page = await openFixture('SheetDeleteFixture', { width: 390, height: 844, theme, props: { deleted: '/sections/1/delete', ends } });
				try {
					await page.raw.fill('#name', 'Sección uno');
					await page.raw.click('.t-sheet-delete > button');
					const sent = page.raw.waitForRequest((request) => request.url().endsWith('/sections/1/delete'), { timeout: 5000 });
					await page.raw.click('.t-dialog:not([popover]) .t-btn--destructive');
					const request = await sent;
					expect(request.method()).toBe('POST');
					expect(await page.raw.locator('#saved').count()).toBe(0);
				} finally {
					await page.close();
				}
			}, 60000);
		}
	});
}

describe('SheetDelete on a page without JavaScript', () => {
	it('opens its confirmation, closes it with Cancel and deletes with its answer', async () => {
		const engine = currentEngine();
		bare ??= await (engine === 'webkit' ? webkit : chromium).launch();
		const context = await bare.newContext({ ...(engine === 'webkit' ? devices['iPhone 13'] : {}), viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
		const read = (path: string) => readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');
		const css = read('../../../dist/tokens.css') + read('../../../styles/telar.css');
		const { body } = render(SheetDeleteFixture, { props: { deleted: '/sections/1/delete' } });
		const posts: string[] = [];
		const page = await context.newPage();
		await page.route('http://telar.test/**', (route) => {
			if (route.request().method() === 'POST') posts.push(new URL(route.request().url()).pathname);
			return route.fulfill({ contentType: 'text/html', body: `<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>${css}</style></head><body style="margin:0">${body}</body></html>` });
		});
		try {
			await page.goto('http://telar.test/sections/1');
			const shown = () => page.locator('[popover]').evaluate((one) => one.getBoundingClientRect().width > 0);
			expect(await shown()).toBe(false);
			await page.click('.t-sheet-delete > button');
			expect(await shown()).toBe(true);
			const found = await page.evaluate(confirmation);
			expect([found.onTop, found.answers[0][1] === found.answers[1][1]]).toEqual([true, true]);
			await page.click('[popover] .t-btn--secondary');
			expect(await shown()).toBe(false);
			await page.click('.t-sheet-delete > button');
			await Promise.all([page.waitForNavigation(), page.click('[popover] .t-btn--destructive')]);
			expect(posts).toEqual(['/sections/1/delete']);
		} finally {
			await context.close();
		}
	}, 60000);
});
