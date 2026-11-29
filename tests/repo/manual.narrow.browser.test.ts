import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { closeHarness, openManual } from './browser/harness';

afterAll(closeHarness);

const root = fileURLToPath(new URL('./playground/manual/pages/', import.meta.url));
const paths = ['start', ...['foundations', 'components'].flatMap((folder) => readdirSync(`${root}/${folder}`).filter((file) => file.endsWith('.svelte')).map((file) => `${folder}/${file.slice(0, -'.svelte'.length)}`))];

describe('the manual on a 320 wide phone (TELAR-283)', () => {
	it('keeps every page within the width of the screen, with the buttons of the top bar still 44 to touch', async () => {
		expect(paths.length).toBeGreaterThan(30);
		const page = await openManual('start', { width: 320, height: 700, touch: true });
		try {
			const address = new URL(page.raw.url());
			const wrong: string[] = [];
			for (const path of paths) {
				address.searchParams.set('doc', path);
				await page.raw.goto(address.href);
				await page.raw.waitForSelector('html[data-ready="1"]');
				const found = await page.raw.evaluate(() => ({
					width: document.documentElement.scrollWidth,
					// What sticks out of the bar does not always widen the document, so each of its buttons is measured too
					buttons: [...document.querySelectorAll('header.t-topbar .t-iconbtn')].map((one) => {
						const box = one.getBoundingClientRect();
						return { width: Math.round(box.width), height: Math.round(box.height), right: Math.round(box.right) };
					})
				}));
				expect(found.buttons.length, path).toBe(4);
				if (found.width > 320 || found.buttons.some((one) => one.width < 44 || one.height < 44 || one.right > 320)) wrong.push(`${path}: ${found.width}, ${found.buttons.map((one) => `${one.width}x${one.height}@${one.right}`).join(' ')}`);
			}
			expect(wrong).toEqual([]);
		} finally {
			await page.close();
		}
	}, 300000);
});
