import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from '../browser/harness';
import { heavyTexts } from '../browser/heavy';

afterAll(closeHarness);

const tokens = JSON.parse(readFileSync(new URL('../../tokens/tokens.json', import.meta.url), 'utf8')).type.families;
const nameOf = (stack: string) => stack.match(/^"([^"]+)"/)![1];
const telar = [nameOf(tokens.serif), nameOf(tokens.sans), nameOf(tokens.mono)];
const mono = nameOf(tokens.mono);

const root = fileURLToPath(new URL('./manual/pages/', import.meta.url));
const paths = ['start', ...['foundations', 'components'].flatMap((folder) => readdirSync(`${root}/${folder}`).filter((file) => file.endsWith('.svelte')).map((file) => `${folder}/${file.slice(0, -'.svelte'.length)}`))];

describe('the type of the text of the manual (TELAR-282)', () => {
	it('draws every text of every page with a family of Telar, its code with the mono one, and none in 600 or more', async () => {
		expect(paths.length).toBeGreaterThan(30);
		const page = await openManual('start', { width: 1280, height: 900, touch: false });
		try {
			const address = new URL(page.raw.url());
			const wrong: string[] = [];
			for (const path of paths) {
				address.searchParams.set('doc', path);
				await page.raw.goto(address.href);
				await page.raw.waitForSelector('html[data-ready="1"]');
				const found = await page.raw.evaluate(
					({ telar, mono }) =>
						[...document.querySelectorAll('body *')]
							.filter((one) => one.getClientRects().length && [...one.childNodes].some((node) => node.nodeType === 3 && node.textContent!.trim()))
							.flatMap((one) => {
								// The first family of the list is the one the text is drawn with. Chromium writes a name with spaces in quotes and WebKit does not
								const family = getComputedStyle(one).fontFamily.split(',')[0].trim().replace(/^"(.*)"$/, '$1');
								const fits = one.closest('main code') ? family === mono : telar.includes(family);
								return fits ? [] : [`${one.tagName.toLowerCase()} [${family}] ${one.textContent!.trim().slice(0, 40)}`];
							}),
					{ telar, mono }
				);
				const heavy = await heavyTexts(page.raw);
				for (const list of [found, heavy]) if (list.length) wrong.push(`${path} (${list.length}): ${list[0]}`);
			}
			expect(wrong).toEqual([]);
		} finally {
			await page.close();
		}
	}, 300000);
});
