import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';

afterAll(closeHarness);

const root = fileURLToPath(new URL('../../', import.meta.url));
const log = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
const plain = (text: string) => text.replace(/``(.+?)``|`([^`]+)`/g, (_, double, single) => double ?? single).replace(/\s+/g, ' ').trim();

// The lines of one list in the versions of the guide, read without the reader of the page so the page is not compared with itself
const sections = log.split(/^## /m).slice(1);
const released = sections.some((one) => one.startsWith('v0.9.0\n'));
const span = ['v0.8.0', released ? 'v0.9.0' : 'Unreleased'].map((title) => sections.find((one) => one.startsWith(`${title}\n`))!);
const expected = (title: string) => {
	const lines = span.flatMap((section) =>
		(section.split(/^### /m).find((one) => one.startsWith(`${title}\n`)) ?? '').split('\n').filter((line) => /^\s*- /.test(line) && line !== '- Nada.')
	);
	return lines.length ? lines.map((line) => plain(line.replace(/^\s*- /, ''))) : ['Nada.'];
};

describe('the page Migration of the manual', () => {
	for (const [theme, size] of [['light', { width: 390, height: 844, touch: true }], ['dark', { width: 1440, height: 900 }]] as const) {
		it(`lists what was added, changed, removed and deprecated from v0.7.0 to v0.9.0, in ${theme} at ${size.width}`, async () => {
			const page = await openManual('foundations/migration', { ...size, theme });
			try {
				expect(await page.raw.textContent('h1')).toBe('Migration');
				const content = page.raw.locator('[data-changes]');
				expect(await content.locator('h4').allTextContents()).toEqual(['Added', 'Changed', 'Breaking', 'Deprecated']);
				for (const [at, title] of ['Added', 'Changed', 'Breaking', 'Deprecated'].entries()) {
					const shown = await content.locator('h4 + ul').nth(at).evaluate((list) => [...list.querySelectorAll('li')].map((item) => (item.querySelector('ul') ? [...item.childNodes].filter((node) => node.nodeName !== 'UL') : [item]).map((node) => node.textContent).join('').replace(/\s+/g, ' ').trim()));
					expect(shown, title).toEqual(expected(title));
				}
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}

	it('says how to move from Upload to FileUpload, with each prop of Upload that has another name or place, and where to see it', async () => {
		const page = await openManual('foundations/migration', { width: 390, height: 844, touch: true });
		try {
			const section = page.raw.locator('[data-upload]');
			const [before, after] = await section.locator('pre').allInnerTexts();
			expect(before).toMatch(/^<Upload\s+round/);
			expect(after).toMatch(/<FileUpload[^]*photo\s+shape="round"[^]*bind:files/);
			const said = await section.innerText();
			for (const one of ['round', 'image', 'progress', 'error', 'onselect', 'crop', 'href']) expect(said).toContain(one);
			await section.getByRole('link', { name: 'File upload' }).click();
			await page.raw.waitForFunction(() => document.querySelector('h1')?.textContent === 'File upload');
		} finally {
			await page.close();
		}
	}, 60000);
});
