import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual, type FixturePage } from './browser/harness';
import { exampleOf } from './playground/manual/code';

afterAll(closeHarness);

const piece = (name: string) => readFileSync(join(fileURLToPath(new URL('./playground/pieces/', import.meta.url)), `${name}.svelte`), 'utf8');
const state = (page: FixturePage, name: string, piece: string) => page.raw.locator(`[data-piece="${piece}"] [data-state="${name}"]`);
const lines = (scope: ReturnType<typeof state>) => scope.locator('.ln').evaluateAll((nodes) => nodes.map((node) => node.textContent!.replace(/^\d+/, '')).join('\n'));

/** Records what the page copies: only Chromium lets a test read the clipboard, and WebKit would ask the person. */
async function recordClipboard(page: FixturePage) {
	await page.raw.evaluate(() => {
		const holder = window as unknown as { __copied?: string };
		Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text: string) => void (holder.__copied = text) } });
	});
	return () => page.raw.evaluate(() => (window as unknown as { __copied?: string }).__copied ?? '');
}

for (const theme of ['light', 'dark'] as const) {
	for (const [name, size] of [['a desktop', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844, touch: true }]] as const) {
		const phone = name === 'a phone';
		describe(`the code of an example in the manual, on ${name} (${theme})`, () => {
			const press = (target: ReturnType<FixturePage['raw']['locator']>) => (phone ? target.tap() : target.click());

			it('gives every example of the page a closed "Ver código" button, with no code drawn until it is opened', async () => {
				const page = await openManual('components/selection', { theme, ...size });
				try {
					const examples = await page.raw.locator('[data-state]').count();
					expect(examples).toBeGreaterThan(10);
					const buttons = page.raw.locator('[data-state] button[aria-expanded]', { hasText: 'Ver código' });
					expect(await buttons.count()).toBe(examples);
					expect(await page.raw.locator('[data-state] button[aria-expanded="true"]').count()).toBe(0);
					expect(await page.raw.locator('.t-codeblock').count()).toBe(0);
				} finally {
					await page.close();
				}
			});

			it('opens the code of an example that is only classes, with its file, in Svelte alone, and closes it', async () => {
				const page = await openManual('components/selection', { theme, ...size });
				try {
					const on = state(page, 'On', 'Switch');
					const button = on.getByRole('button', { name: 'Ver código' });
					await press(button);
					expect(await on.getByRole('button', { name: 'Ocultar código' }).getAttribute('aria-expanded')).toBe('true');
					expect(await on.locator('.t-codeblock-file').textContent()).toBe('On.svelte');
					expect(await on.locator('.t-codeblock-kind').isVisible()).toBe(!phone);
					expect(await on.locator('[role="tab"]').count()).toBe(0);
					expect(await lines(on)).toBe(exampleOf(piece('Switch'), 'On')!.svelte);
					// Only that example opened
					expect(await page.raw.locator('.t-codeblock').count()).toBe(1);
					expect(await state(page, 'Off', 'Switch').locator('.t-codeblock').count()).toBe(0);
					await press(on.getByRole('button', { name: 'Ocultar código' }));
					expect(await on.locator('.t-codeblock').count()).toBe(0);
					expect(await on.getByRole('button', { name: 'Ver código' }).getAttribute('aria-expanded')).toBe('false');
				} finally {
					await page.close();
				}
			});

			it('shows the Svelte of an example with a component, and its HTML in the other tab, read from what the page draws', async () => {
				const page = await openManual('components/selection', { theme, ...size });
				try {
					const segmented = state(page, 'Segmented', 'OptionGroup');
					await press(segmented.getByRole('button', { name: 'Ver código' }));
					expect(await segmented.locator('[role="tab"]').allTextContents()).toEqual(['Svelte', 'HTML']);
					expect(await segmented.locator('.t-codeblock-file').textContent()).toBe('Segmented.svelte');
					expect(await segmented.locator('.t-codeblock-kind').textContent()).toBe('Componente OptionGroup');
					const svelte = exampleOf(piece('OptionGroup'), 'Segmented')!.svelte;
					expect(await lines(segmented)).toBe(svelte);
					expect(svelte).toContain("import OptionGroup from 'telar/components/OptionGroup.svelte';");
					await press(segmented.locator('[role="tab"]', { hasText: 'HTML' }));
					const html = await lines(segmented);
					// It is the DOM of the example: the segments with their classes, and nothing of Svelte
					expect(html).toContain('t-seg');
					expect(html).toContain('Semana');
					expect(html).not.toMatch(/svelte-|<!--|import /);
					const drawn = await segmented.locator('.t-seg').evaluate((node) => node.querySelectorAll('button').length);
					expect(html.match(/<button/g)!.length).toBe(drawn);
				} finally {
					await page.close();
				}
			});

			it('copies the code of the chosen tab of an example and says "Copiado"', async () => {
				const page = await openManual('components/selection', { theme, ...size });
				try {
					const copied = await recordClipboard(page);
					const segmented = state(page, 'Segmented', 'OptionGroup');
					await press(segmented.getByRole('button', { name: 'Ver código' }));
					await press(segmented.getByRole('button', { name: 'Copiar código' }));
					await segmented.locator('.t-codeblock-copied').waitFor();
					expect(await segmented.locator('.t-codeblock-copied').textContent()).toBe('Copiado');
					expect(await copied()).toBe(exampleOf(piece('OptionGroup'), 'Segmented')!.svelte);
					await press(segmented.locator('[role="tab"]', { hasText: 'HTML' }));
					await press(segmented.getByRole('button', { name: 'Copiar código' }));
					await page.raw.waitForFunction(() => (window as unknown as { __copied?: string }).__copied?.startsWith('<'));
					expect(await copied()).toBe(await lines(segmented));
				} finally {
					await page.close();
				}
			});

			it(phone ? 'draws the code compact on the phone: the whole width with 16 of margin, no kind' : 'draws the code in its full width, with its kind', async () => {
				const page = await openManual('components/selection', { theme, ...size });
				try {
					const segmented = state(page, 'Segmented', 'OptionGroup');
					await press(segmented.getByRole('button', { name: 'Ver código' }));
					const block = segmented.locator('.t-codeblock');
					expect(await block.evaluate((node) => node.classList.contains('t-codeblock--compact'))).toBe(phone);
					const box = await page.rect('[data-state="Segmented"] .t-codeblock');
					if (phone) expect([Math.round(box.left), Math.round(390 - box.right)]).toEqual([16, 16]);
					else expect(Math.round(box.width)).toBeGreaterThan(500);
					expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
					const { kw, str } = await page.raw.evaluate(() => ({ kw: getComputedStyle(document.querySelector('.t-codeblock .t-sx-kw')!).color, str: getComputedStyle(document.querySelector('.t-codeblock .t-sx-str')!).color }));
					expect(kw).not.toBe(str);
					expect(await page.raw.locator('.telar').first().getAttribute('data-theme')).toBe(theme);
				} finally {
					await page.close();
				}
			});
		});
	}
}
