import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import * as helpers from '../../testing/index.js';
import { closeHarness, openManual } from '../browser/harness';
import { installCommand } from './manual/install';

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

	it('says how to run telar-check before upgrading and what its exit codes mean', async () => {
		const page = await openManual('foundations/migration');
		try {
			const section = page.raw.locator('[data-check]');
			const commands = await section.locator('pre').allInnerTexts();
			expect(commands.map((one) => one.trim())).toEqual([installCommand('0.9.0'), 'npx telar-check src tests']);
			const codes = await section.locator('[data-code]').evaluateAll((all) => all.map((one) => [one.getAttribute('data-code'), one.textContent!.replace(/\s+/g, ' ').trim()]));
			expect(codes.map(([code]) => code)).toEqual(['0', '1', '2']);
			for (const [at, said] of ['no hay nada que cambiar', 'hay usos que cambiar', 'no pudo revisar'].entries()) expect(codes[at][1]).toContain(said);
			expect(await section.innerText()).toContain('no cambia ningún archivo');
			// It is read before what changes: it is the first thing to do
			expect(await page.raw.locator('h2').allTextContents()).toEqual(expect.arrayContaining(['Before upgrading', 'What changes']));
			expect((await page.raw.locator('h2').allTextContents()).indexOf('Before upgrading')).toBeLessThan((await page.raw.locator('h2').allTextContents()).indexOf('What changes'));
		} finally {
			await page.close();
		}
	}, 90000);

	it('says how to move a test that reads an internal piece to @deducoder/telar/testing, with helpers and methods that exist', async () => {
		const page = await openManual('foundations/migration');
		try {
			const section = page.raw.locator('[data-moves]');
			const rows = await section.locator('[data-helper]').evaluateAll((all) => all.map((one) => one.getAttribute('data-helper')));
			expect(rows.sort()).toEqual(Object.keys(helpers).sort());

			const [before, after] = await section.locator('pre').allInnerTexts();
			expect(before).toContain('.t-');
			expect(after).toContain("from '@deducoder/telar/testing'");
			expect(after).not.toMatch(/\.t-|waitForTimeout/);
			// Each helper the example imports is one of @deducoder/telar/testing, and each method it calls is one the helper has
			const anything: unknown = new Proxy(() => anything, { get: () => anything });
			const imported = /import \{ ([^}]+) \} from '@deducoder\/telar\/testing'/.exec(after)![1].split(', ');
			for (const name of imported) expect(Object.keys(helpers), name).toContain(name);
			const made = [...after.matchAll(/const (\w+) = (\w+)\(page/g)];
			expect(made.length).toBeGreaterThan(0);
			for (const [, variable, helper] of made) {
				const one = (helpers as unknown as Record<string, (page: unknown, name: string) => object>)[helper](anything, 'x');
				const called = [...after.matchAll(new RegExp(`\\b${variable}\\.(\\w+)\\(`, 'g'))].map((found) => found[1]);
				expect(called.length, variable).toBeGreaterThan(0);
				for (const method of called) expect(Object.keys(one), `${variable}.${method}`).toContain(method);
			}

			// What to do with a piece no helper covers
			const without = await section.locator('[data-without]').innerText();
			for (const said of ['rol y nombre accesible', 'data-testid', 'bórrala', 'pide que Telar la publique', 'sin navegador']) expect(without).toContain(said);
		} finally {
			await page.close();
		}
	}, 90000);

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
