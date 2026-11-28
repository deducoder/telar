import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openFixture, type FixturePage, behaviorThemes } from '../tests/repo/browser/harness';

afterAll(closeHarness);

const tokens = JSON.parse(readFileSync(join(fileURLToPath(new URL('.', import.meta.url)), '..', 'tokens', 'tokens.json'), 'utf8'));
const role = (name: string) => tokens.color.roles.find((one: { name: string }) => one.name === name).value as { light: string; dark: string };
const rgb = (hex: string) => `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

/** What a color of the tokens is on the page, as the browser computes it. */
const resolved = (page: FixturePage, name: string) =>
	page.raw.locator('#block').evaluate((block, variable) => {
		const probe = document.createElement('i');
		probe.style.color = `var(--${variable})`;
		block.append(probe);
		const color = getComputedStyle(probe).color;
		probe.remove();
		return color;
	}, name);

for (const theme of behaviorThemes) {
	describe(`the code block (${theme})`, () => {
		it('draws its head at 56 plus its 1px line with the Svelte and HTML tabs, the file, the kind and the copy button at the end, over --surface-alt', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 1440, height: 800 });
			try {
				const block = await page.rect('#block');
				const head = await page.rect('#head');
				expect(Math.round(head.height)).toBe(57);
				expect(Math.round(block.width)).toBe(820);
				const [svelte, html, file, kind, copy] = await Promise.all(['#svelte', '#html', '#file', '#kind', '#copy'].map((selector) => page.rect(selector)));
				expect([svelte.left < html.left, html.right < file.left, file.right <= kind.left, kind.right < copy.left]).toEqual([true, true, true, true]);
				expect(Math.round(block.right - copy.right)).toBe(8);
				expect(Math.round(copy.width)).toBe(44);
				expect((await page.style('#block', ['backgroundColor', 'overflow'])).backgroundColor).toBe(await resolved(page, 'surface-alt'));
				expect(await page.style('#head', ['borderBottomColor', 'borderBottomWidth'])).toEqual({ borderBottomColor: await resolved(page, 'line'), borderBottomWidth: '1px' });
				expect(await page.style('#file', ['fontSize', 'lineHeight', 'fontFamily'])).toMatchObject({ fontSize: '13px', lineHeight: '18px' });
				expect((await page.style('#file', ['fontFamily'])).fontFamily).toMatch(/mono/i);
			} finally {
				await page.close();
			}
		});

		it('marks the chosen tab with the tint of the accent and keeps the other one muted, and each tab can be touched in 44', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 1440, height: 800 });
			try {
				expect(await page.style('#svelte', ['backgroundColor', 'color'])).toEqual({ backgroundColor: await resolved(page, 'accent-tint'), color: await resolved(page, 'accent') });
				expect(await page.style('#html', ['backgroundColor', 'color'])).toEqual({ backgroundColor: 'rgba(0, 0, 0, 0)', color: await resolved(page, 'text-muted') });
				for (const selector of ['#svelte', '#html']) {
					const tab = await page.rect(selector);
					expect(Math.round(tab.height)).toBe(32);
					const at = (y: number) => page.raw.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.id, { x: tab.left + tab.width / 2, y });
					expect(await at(tab.top - 5), `${selector} above`).toBe(selector.slice(1));
					expect(await at(tab.bottom + 5), `${selector} below`).toBe(selector.slice(1));
				}
			} finally {
				await page.close();
			}
		});

		it('writes the code in 13/22 mono with a line number of 32 at 16 from it, muted and never selected', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 1440, height: 800 });
			try {
				expect(await page.style('#pre', ['fontSize', 'lineHeight', 'overflowX', 'tabSize'])).toMatchObject({ fontSize: '13px', lineHeight: '22px', overflowX: 'auto' });
				expect((await page.style('#pre', ['fontFamily'])).fontFamily).toMatch(/mono/i);
				expect(await page.style('.ln > i', ['display', 'width', 'marginRight', 'textAlign', 'userSelect', 'color'])).toMatchObject({ width: '32px', marginRight: '16px', textAlign: 'right', color: await resolved(page, 'text-muted') });
				expect((await page.style('.ln > i', ['userSelect'])).userSelect).toBe('none');
				const lines = await page.raw.locator('.ln').evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().height)));
				expect(lines).toEqual([22, 22, 22, 22, 22]);
			} finally {
				await page.close();
			}
		});

		it('paints the code with the four syntax tokens and the signs, comments and numbers with --text-muted', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 1440, height: 800 });
			try {
				const color = async (selector: string) => (await page.style(selector, ['color'])).color;
				expect(await color('.t-sx-kw')).toBe(rgb(role('code-keyword')[theme]));
				expect(await color('.t-sx-t')).toBe(rgb(role('code-tag')[theme]));
				expect(await color('.t-sx-attr')).toBe(rgb(role('code-attr')[theme]));
				expect(await color('.t-sx-str')).toBe(rgb(role('code-string')[theme]));
				for (const selector of ['.t-sx-p', '.t-sx-pun', '.t-sx-com']) expect(await color(selector), selector).toBe(await resolved(page, 'text-muted'));
				expect(await color('#pre code')).toBe(await resolved(page, 'text'));
			} finally {
				await page.close();
			}
		});

		it('never breaks or cuts a line: the code slides sideways inside the block and the block keeps its width', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 390, height: 800, touch: true });
			try {
				const size = await page.raw.locator('#pre').evaluate((pre) => ({ scroll: pre.scrollWidth, client: pre.clientWidth, page: document.documentElement.scrollWidth, window: innerWidth }));
				expect(size.scroll).toBeGreaterThan(size.client);
				expect(size.page).toBeLessThanOrEqual(size.window);
				expect(await page.style('.ln', ['whiteSpace'])).toEqual({ whiteSpace: 'pre' });
				expect(Math.round((await page.rect('.ln:nth-child(5)')).height)).toBe(22);
			} finally {
				await page.close();
			}
		});

		it('shows "Copiado" in the success color just before the copy button, as a status', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 1440, height: 800, props: { copied: 'true' } });
			try {
				expect(await page.attribute('#copied', 'role')).toBe('status');
				expect(await page.raw.textContent('#copied')).toBe('Copiado');
				expect((await page.style('#copied', ['color'])).color).toBe(await resolved(page, 'success'));
				expect((await page.rect('#copied')).right).toBeLessThan((await page.rect('#copy')).left);
			} finally {
				await page.close();
			}
		});

		it('is compact on a phone: it fills the width with 16 of margin, drops the kind, narrows the numbers and cuts the file name with an ellipsis', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 390, height: 844, touch: true, props: { compact: 'true' } });
			try {
				const block = await page.rect('#block');
				expect([Math.round(block.left), Math.round(390 - block.right)]).toEqual([16, 16]);
				expect((await page.style('#kind', ['display'])).display).toBe('none');
				expect(await page.style('.ln > i', ['width', 'marginRight'])).toEqual({ width: '24px', marginRight: '12px' });
				expect(await page.style('#head', ['columnGap'])).toEqual({ columnGap: '8px' });
				expect(await page.style('#file', ['textOverflow', 'whiteSpace', 'overflow'])).toEqual({ textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' });
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		});

		it('keeps its code at 13/22 on a phone: the phone never enlarges it, though its lines are wider than the screen', async () => {
			const page = await openFixture('CodeBlockFixture', { theme, width: 390, height: 844, touch: true, props: { compact: 'true' } });
			try {
				expect(await page.style('.ln', ['fontSize', 'lineHeight'])).toEqual({ fontSize: '13px', lineHeight: '22px' });
				expect(await page.textSizeAdjust('#pre', '.t-codeblock')).toEqual({ '-webkit-text-size-adjust': '100%', 'text-size-adjust': '100%' });
			} finally {
				await page.close();
			}
		});
	});
}
