import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, behaviorThemes } from '../../../tests/repo/browser/harness';

afterAll(closeHarness);

const SVELTE_FIRST_LINE = '<script>';
const HTML_FIRST_LINE = '<div class="t-seg" role="group" aria-label="Vista">';

const shown = (page: FixturePage) => page.raw.locator('.ln').evaluateAll((lines) => lines.map((line) => line.textContent!.replace(/^\d+/, '')).join('\n'));
const icon = (page: FixturePage) => page.raw.locator('.t-codeblock-head .t-iconbtn path').getAttribute('d');

/** What the page copies: Chromium lets a test read the real clipboard; WebKit does not, so there the call to it is recorded. */
async function watchClipboard(page: FixturePage): Promise<() => Promise<string>> {
	if (page.engine === 'chromium') {
		await page.raw.context().grantPermissions(['clipboard-read', 'clipboard-write']);
		return () => page.raw.evaluate(() => navigator.clipboard.readText());
	}
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __copied?: string };
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void (holder.__copied = text) } });
	});
	return () => page.raw.evaluate(() => (window as unknown as { __copied?: string }).__copied ?? '');
}

for (const theme of behaviorThemes) {
	for (const [name, size] of [['a desktop', { width: 1440, height: 800 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		describe(`the code block on ${name} (${theme})`, () => {
			const compact = name === 'a phone' ? 'true' : 'false';
			const tap = (page: FixturePage, selector: string) => (name === 'a phone' ? page.raw.locator(selector).tap() : page.raw.locator(selector).click());

			it('draws the head with its file, its tabs and its kind, and the code with a number on each line, painted with the syntax colors', async () => {
				const page = await openFixture('CodeBlockComponentFixture', { theme, ...size, props: { compact } });
				try {
					expect(await page.raw.locator('[role="tab"]').allTextContents()).toEqual(['Svelte', 'HTML']);
					expect(await page.raw.textContent('.t-codeblock-file')).toBe('Vista.svelte');
					expect(await page.raw.locator('.ln > i').allTextContents()).toEqual(['1', '2', '3', '4', '5', '6', '7', '8']);
					expect((await shown(page)).split('\n')[0]).toBe(SVELTE_FIRST_LINE);
					const color = (selector: string) => page.style(selector, ['color']).then((style) => style.color);
					expect(await color('.t-sx-kw')).not.toBe(await color('.t-sx-str'));
					expect(await color('.t-sx-kw')).toBe(await page.variable('.t-codeblock', '--code-keyword').then((hex) => `rgb(${[1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(', ')})`));
					expect(await page.raw.locator('.t-codeblock-kind').isVisible()).toBe(compact === 'false');
				} finally {
					await page.close();
				}
			});

			it('shows the code of the other tab when it is chosen', async () => {
				const page = await openFixture('CodeBlockComponentFixture', { theme, ...size, props: { compact } });
				try {
					await tap(page, '[role="tab"]:has-text("HTML")');
					expect((await shown(page)).split('\n')[0]).toBe(HTML_FIRST_LINE);
					expect(await page.raw.locator('[role="tab"]').evaluateAll((tabs) => tabs.map((tab) => tab.getAttribute('aria-selected')))).toEqual(['false', 'true']);
					await tap(page, '[role="tab"]:has-text("Svelte")');
					expect((await shown(page)).split('\n')[0]).toBe(SVELTE_FIRST_LINE);
				} finally {
					await page.close();
				}
			});

			it('copies the code of the chosen tab, shows the check and "Copiado" for 2 s and then goes back by itself', async () => {
				const page = await openFixture('CodeBlockComponentFixture', { theme, ...size, props: { compact } });
				try {
					const copied = await watchClipboard(page);
					// The clock stops: the 2 s pass only when the test says so
					await page.raw.clock.install({ time: 0 });
					await page.raw.clock.pauseAt(1000);
					const head = await page.rect('.t-codeblock-head');
					const before = await icon(page);
					await tap(page, '[aria-label="Copiar código"]');
					await page.raw.locator('.t-codeblock-copied').waitFor();
					expect(await copied()).toBe((await shown(page)));
					expect(await page.raw.textContent('.t-codeblock-copied')).toBe('Copiado');
					expect(await icon(page)).not.toBe(before);
					// The head keeps its height and the copy button its place: nothing jumps when the word comes
					expect((await page.rect('.t-codeblock-head')).height).toBe(head.height);
					expect(Math.round((await page.rect('[aria-label="Copiar código"]')).right)).toBe(Math.round(head.right - 8));
					await page.raw.clock.runFor(1999);
					expect(await page.raw.locator('.t-codeblock-copied').count()).toBe(1);
					await page.raw.clock.runFor(1);
					await page.raw.locator('.t-codeblock-copied').waitFor({ state: 'detached' });
					expect(await icon(page)).toBe(before);

					await tap(page, '[role="tab"]:has-text("HTML")');
					await tap(page, '[aria-label="Copiar código"]');
					await page.raw.locator('.t-codeblock-copied').waitFor();
					const html = await copied();
					expect(html.split('\n')[0]).toBe(HTML_FIRST_LINE);
					expect(html).toBe(await shown(page));
				} finally {
					await page.close();
				}
			});

			it('never goes wider than the screen: its code slides sideways inside the block', async () => {
				const page = await openFixture('CodeBlockComponentFixture', { theme, ...size, props: { compact } });
				try {
					const size = await page.raw.locator('pre').evaluate((pre) => ({ scroll: pre.scrollWidth, client: pre.clientWidth }));
					expect(size.scroll).toBeGreaterThan(size.client);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					if (compact === 'true') {
						const block = await page.rect('.t-codeblock');
						expect([Math.round(block.left), Math.round(390 - block.right)]).toEqual([16, 16]);
					}
				} finally {
					await page.close();
				}
			});
		});
	}
}

describe('the code block with tabs, file name and note in its head on a 390 phone', () => {
	it('keeps the copy button inside the block before and after copying, with the note below the name and nothing hidden', async () => {
		const page = await openFixture('CodeBlockComponentFixture', { width: 390, height: 844, touch: true });
		try {
			await watchClipboard(page);
			await page.raw.clock.install({ time: 0 });
			await page.raw.clock.pauseAt(1000);
			const inside = async (words: string[]) => {
				const [block, head, button] = await Promise.all(['.t-codeblock', '.t-codeblock-head', '[aria-label="Copiar código"]'].map((selector) => page.rect(selector)));
				expect(button.left).toBeGreaterThanOrEqual(block.left);
				expect(button.right).toBeLessThanOrEqual(block.right);
				expect(button.top).toBeGreaterThanOrEqual(head.top);
				expect(button.bottom).toBeLessThanOrEqual(head.bottom);
				expect(Math.round(button.width)).toBe(44);
				for (const word of words) {
					const box = await page.rect(word);
					expect(box.width, word).toBeGreaterThan(0);
					expect(box.right, word).toBeLessThanOrEqual(button.left);
					expect(box.top, word).toBeGreaterThanOrEqual(head.top);
					expect(box.bottom, word).toBeLessThanOrEqual(head.bottom);
					expect(await page.raw.locator(word).evaluate((node) => node.scrollWidth <= node.clientWidth), word).toBe(true);
				}
			};
			await inside(['.t-codeblock-file', '.t-codeblock-kind']);
			expect((await page.rect('.t-codeblock-kind')).top).toBeGreaterThanOrEqual((await page.rect('.t-codeblock-file')).bottom);
			await page.raw.locator('[aria-label="Copiar código"]').tap();
			await page.raw.locator('.t-codeblock-copied').waitFor();
			await inside(['.t-codeblock-file', '.t-codeblock-kind', '.t-codeblock-copied']);
		} finally {
			await page.close();
		}
	});
});

describe('the code block with one version only', () => {
	it('shows no tabs and that version', async () => {
		const page = await openFixture('CodeBlockComponentFixture', { width: 1440, height: 800, props: { both: 'false' } });
		try {
			expect(await page.raw.locator('[role="tab"]').count()).toBe(0);
			expect((await shown(page)).split('\n')[0]).toBe(SVELTE_FIRST_LINE);
		} finally {
			await page.close();
		}
	});
});
