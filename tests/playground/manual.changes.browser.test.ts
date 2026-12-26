import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { dates } from './manual/releases';

afterAll(closeHarness);

const log = readFileSync(join(fileURLToPath(new URL('../../', import.meta.url)), 'CHANGELOG.md'), 'utf8');

// What a person reads in each line of the file, without its marks. It does not use the reader of the page, so the page is not compared with itself
const written = log
	.split('\n')
	.slice(1)
	.map((line) =>
		line
			.replace(/^\s*(#+|-) /, '')
			.replace(/``(.+?)``|`([^`]+)`/g, (_, double, single) => double ?? single)
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
			.replace(/\s+/g, ' ')
			.trim()
	)
	.filter(Boolean);

describe('the page Changes of the manual', () => {
	for (const [theme, size] of [['light', { width: 390, height: 844, touch: true }], ['dark', { width: 1440, height: 900 }]] as const) {
		it(`shows what CHANGELOG.md says, every line in its order, in ${theme} at ${size.width}`, async () => {
			const page = await openManual('foundations/changes', { ...size, theme });
			try {
				expect(await page.raw.textContent('h1')).toBe('Changes');
				const content = page.raw.locator('[data-changelog]');
				const shown = (await content.evaluate((root) => root.textContent!)).replace(/\s+/g, ' ');
				let from = 0;
				const missing = written.filter((line) => {
					const at = shown.indexOf(line, from);
					if (at >= 0) from = at + line.length;
					return at < 0;
				});
				expect(missing).toEqual([]);
				expect(await content.locator('li').count()).toBe(log.split('\n').filter((line) => /^\s*- /.test(line)).length);
				expect(await content.locator('h2').allTextContents()).toEqual([...log.matchAll(/^## (.+)$/gm)].map((found) => found[1]));
				// Under the number of each version, the day it was released, or that it is not yet
				expect(await content.locator('h2 + [data-when]').evaluateAll((all) => all.map((one) => one.getAttribute('datetime') ?? one.textContent))).toEqual(
					[...log.matchAll(/^## (.+)$/gm)].map(([, title]) => dates[title] ?? 'Por publicar')
				);
				// Each change is a line of a list with its dot, with no box, and what is told of it goes under it, muted
				const lists = await content.evaluate((root) => {
					const muted = getComputedStyle(root.querySelector('[data-when]')!).color;
					return [...root.querySelectorAll('h4 + ul > li')].map((item) => {
						const { listStyleType, backgroundColor, paddingLeft } = getComputedStyle(item);
						const told = item.querySelector('ul');
						return [listStyleType, backgroundColor, paddingLeft, !told || getComputedStyle(told).color === muted].join(' ');
					});
				});
				expect([...new Set(lists)]).toEqual(['disc rgba(0, 0, 0, 0) 0px true']);
				expect(await page.raw.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
			} finally {
				await page.close();
			}
		}, 90000);
	}
});
